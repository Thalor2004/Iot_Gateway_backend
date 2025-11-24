import React, { use, useContext, useEffect, useRef, useState } from 'react'
import styles from './Home.module.css'
import '@fontsource/inter';
import Lora from './LoraNode/Lora';
import Node from './WifiNode/Node';
import { BackendUrlContext } from '@/src/AddressContext/BackendUrl';
import { useApiFunctions } from '@/src/api/api';
import { LoraDataContext } from '../Context/LoraDataContext';
import toast from 'react-hot-toast';
import dayjs from "dayjs";

const useInterval = (callback, delay) => {
  const savedCallback = useRef();

  // Remember the latest callback.
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval.
  useEffect(() => {
    function tick() {
      savedCallback.current();
    }
    if (delay !== null) {
      let id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

const Home = () => {
  const { loraStatus, sensorIds, myMap, sensorStartTimestamp } = useContext(LoraDataContext);
  const [wifiStatus, setWifiStatus] = useState({ devices: [] });

  const { baseUrl, setBaseUrl } = useContext(BackendUrlContext);
  const { _getLoraDevices, _getWifiDevices, _getSensors } = useApiFunctions();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('wifiStatus', JSON.stringify(wifiStatus));
    }
  }, [wifiStatus]);

  const loadSensors = async () => {
    try {
      const response = await _getSensors();

      if(response.status == 503){
        toast.error("Backend not connected");
      }else if(response.status == 500){
        toast.error(response.message);
      }else{
        const arr= [];
        response?.data?.data.map((sensor)=>{
          console.log(sensor.payload.id, sensor.payload);
          // myMap.set(sensor.payload.id, sensor.payload);
          // if (!myMap.current) {
          //   myMap.current = { [sensor.payload.id]: sensor.payload };
          // } else {
          //   myMap.current[sensor.payload.id] = sensor.payload;
          // }
          myMap.current.set(sensor.payload.id, sensor.payload);
          sensorStartTimestamp.current.set(sensor.payload.id, dayjs().unix());
          arr.push(sensor.payload.id);
        })
        sensorIds.current = arr;
      }
      console.log("map", myMap);
      // console.log(response?.data?.data);
    } catch (err) {
      toast.error("Please check Connectivity");
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedWifi = sessionStorage.getItem('wifiStatus');
      setWifiStatus(storedWifi ? JSON.parse(storedWifi) : { devices: [] });

      const backendUrl = sessionStorage.getItem('backendUrl');
      if (!backendUrl) {
        // const enteredUrl = prompt('Enter Backend IP Address');
        // setBaseUrl(enteredUrl);
        // sessionStorage.setItem('backendUrl', enteredUrl);
      }
    }

  }, []);

  useInterval(async () => {
    const response = await _getWifiDevices();
    if(!sensorIds.current) await loadSensors();
    if (response?.data) {
      setWifiStatus(response.data);
    }
  }, 3000);

  return (
    <div className={styles.home}>
      <div className={styles.wifibody}>
        <div className={styles.wificount}>
          Wifi Devices : {wifiStatus.devices?.length}
        </div>
        <div className={styles.wifidevice}>
          {wifiStatus.devices?.length === 0 ? 'Try connecting a device' :
            wifiStatus.devices?.map((device, index) => (
              <Node key={index} mac={device.mac} />
            ))
          }

        </div>
      </div>
      <div className={styles.lorabody}>
        <div className={styles.loracount}>
          Lora Nodes : {loraStatus.devices?.length}
        </div>
        <div className={styles.loradevice}>
          {loraStatus.devices?.length === 0 ? 'Try connecting a device' :
            loraStatus.devices?.map((device, index) => (
              <Lora key={index} id={device.id} />
            ))
          }
        </div>
      </div>
    </div>
  )
}

export default Home
