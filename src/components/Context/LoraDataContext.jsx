import React, { createContext, use, useEffect, useRef, useState } from "react";
import { getDatabase, push, ref } from "firebase/database";
import { deleteApp, getApps, initializeApp } from "firebase/app";
import toast from "react-hot-toast";

export const LoraDataContext = createContext();

export const LoraDataProvider = ({ children }) => {
  const [agricultureData, setAgricultureData] = useState([]);
  const [healthData, setHealthData] = useState([]);
  const [roomData, setRoomData] = useState([]);
  const [allData, setAllData] = useState([]);
  const [upload, setUpload] = useState(false);
  const [firebaseURL, setFirebaseURL] = useState("");
  const [loraStatus, setLoraStatus] = useState({ devices: [] });
  const [toastError, setToastError] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const uploadRef = useRef(upload);
  const firebaseURLRef = useRef(firebaseURL);
  const showToastTimeout = useRef(showToast);
  const sensorIds = useRef();
  const myMap = useRef(new Map());
  const sensorStartTimestamp = useRef(new Map());
  const [selectedDevice, setSelectedDevice] = useState();
  
  useEffect(()=>{
  console.log("map", myMap);
  }, [myMap])

  useEffect(()=>{
  console.log("map timestamp", sensorStartTimestamp);
  }, [sensorStartTimestamp])

  useEffect(() => {
    // console.log("upload useEffect", upload, firebaseURL);
    uploadRef.current = upload;
    if(upload == false){
      console.log("inside upload useEffect")
      if(showToast == true) toast.success("Uploading Stopped");
      setShowToast(false);
    }
  }, [upload]);

  useEffect(() => {
    firebaseURLRef.current = firebaseURL;
  }, [firebaseURL]);

  useEffect(() => {
    showToast == true ? toast.success("Data Uploading"): '';
  }, [showToast]);

  useEffect(() => {
    showToastTimeout.current = showToast;
  }, [showToast]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedLora = sessionStorage.getItem("loraStatus");
      setLoraStatus(storedLora ? JSON.parse(storedLora) : { devices: [] });
    }
    const ws = new WebSocket("ws://0.0.0.0:5000");

    ws.onmessage = (event) => {
      const receivedData = JSON.parse(event.data);

      if (receivedData.type === "device-data") {
        console.log(receivedData.data);
        // sensorIds.current = ['97', '99'];
        console.log(sensorIds.current);
        if(sensorIds.current){
          console.log(receivedData.data.devices);
          const registeredDevices = receivedData.data.devices.filter((device)=> sensorIds.current.includes(Number(device.id)));
          console.log("register device", registeredDevices);
          setLoraStatus({devices : registeredDevices});
        }
        // setLoraStatus(receivedData.data);
        const devices = receivedData?.data?.devices;
        devices.forEach((device) => {
          if(!sensorIds.current || !sensorIds.current.includes(Number(device.id))) return;
          const type = device.type;
          if (type) {
            // console.log("datatatatatat", firebaseURLRef.current);
            // console.log(uploadRef.current);
            if (uploadRef.current === true) {
              // console.log("inside if");
              pushToFirebase(type, device);
            } else {
              // console.log("inside else");
              clearFirebaseApps();
            }
            updateDataByType(type, device);
          } else {
            console.warn("Device type is undefined or invalid:", device);
          }
        });
      }
    };

    return () => ws.close();
  }, []);

  const updateDataByType = (type, newData) => {
    console.log(newData);
    const filterUnique = (prevData, newData) => {
      return [
        ...prevData.filter((item) => item.timestamp !== newData.timestamp),
        newData,
      ];
    };

    if (type === "agriculture") {
      setAgricultureData((prevData) => filterUnique(prevData, newData));
    } else if (type === "health") {
      setHealthData((prevData) => filterUnique(prevData, newData));
    } else if (type === "room") {
      setRoomData((prevData) => filterUnique(prevData, newData));
    } else {
      console.warn("Unknown type received:", type);
    }
    setAllData((prevData) => filterUnique(prevData, newData));
  };

  const clearFirebaseApps = async () => {
    const apps = getApps();
    if (apps.length > 0) {
      await Promise.all(apps.map((app) => deleteApp(app)));
      console.log("All Firebase apps deleted.");
    }
  };

  const pushWithTimeout = (dataRef, data, timeout = 5000) => {
    return Promise.race([
      push(dataRef, data),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Push operation timed out")), timeout)
      ),
    ]);
  };

  const pushToFirebase = async (type, data) => {
    try {
      let firebaseApp;

      if (!getApps().length) {
        firebaseApp = initializeApp({ databaseURL: firebaseURLRef.current });
      } else {
        firebaseApp = getApps()[0];
      }

      const database = getDatabase(firebaseApp);
      const dataRef = ref(database, `/Room sensor`);

      try {
        await pushWithTimeout(dataRef, data);
        setShowToast(true);
      } catch (error) {
        console.log("error timeout", error);
        toast.dismiss();
        if(showToastTimeout.current){
          toast.error("Uploading Failed");
        }else{
          toast.error("Please Check URL and Internet Connection");
          setUpload(false);
          setToastError(true);
        }
        clearFirebaseApps();
        return;
      }
      return;
    } catch (error) {
      console.log("error catch", error);
      toast.dismiss();
      toast.error("Please provide valid database URL");
      setUpload(false);
      setToastError(true);
      clearFirebaseApps();
      return;
    }
  };

  return (
    <LoraDataContext.Provider
      value={{
        agricultureData,
        healthData,
        roomData,
        upload,
        setUpload,
        setFirebaseURL,
        firebaseURL,
        loraStatus,
        setToastError,
        toastError,
        setLoraStatus,
        sensorIds,
        allData,
        myMap,
        sensorStartTimestamp,
        selectedDevice,
        setSelectedDevice
      }}
    >
      {children}
    </LoraDataContext.Provider>
  );
};
