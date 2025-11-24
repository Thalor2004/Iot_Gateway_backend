import { useContext, useEffect, useRef, useState } from "react";
import styles from "./Stream.module.css";
import { useApiFunctions } from "@/src/api/api";
import { BackendUrlContext } from "@/src/AddressContext/BackendUrl";
import { FaPlay, FaStop, FaVideo, FaVideoSlash } from "react-icons/fa";
import { MdCheckCircle, MdCancel } from "react-icons/md";
import toast from "react-hot-toast";
import Tooltip from "@mui/material/Tooltip";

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
};

const Stream = () => {
  const [stream, setStream] = useState(false);
  const [isLoadingStream, setIsLoadingStream] = useState(false);
  //const [cameraCount, setCameraCount] = useState(0);
  const [cameraType, setCameraType] = useState();
  const [ipAddres, setIpAddress] = useState([]);
  const [streamReady, setStreamReady] = useState(false);
  const [play, setPlay] = useState(false);
  const [cameraConnected, setCameraConnected] = useState(false);
  const cameraConnectedRef = useRef(cameraConnected);
  const streamReadyRef = useRef(streamReady);

  const { _postEndStream, _postStartStream, _getAllCamera, _getAllIP } =
    useApiFunctions();

  const { baseUrl } = useContext(BackendUrlContext);

  useEffect(()=>{
    cameraConnectedRef.current = cameraConnected;
  }, [cameraConnected]);
  useEffect(()=>{
    streamReadyRef.current = streamReady;
  }, [streamReady]);

  const checkCamera = async () => {
    const cameraResponse = await _getAllCamera();

    //console.log("cameraREsponse", cameraResponse);

    if (
      cameraResponse?.status === 200 &&
      cameraResponse?.data?.cameraCount > 0
    ) {
      setCameraConnected(true);
    } else if (
      cameraResponse?.status === 200 &&
      cameraResponse?.data?.cameraCount == 0
    ) {
      setCameraConnected(false);
      setStreamReady(false);
      setIpAddress([]);
    }else if(cameraResponse?.status === 500){
      setCameraConnected(false)
      setStreamReady(false)
      setIpAddress([]);
    }
  };

  useEffect(() => {
    const ws = new WebSocket("ws://0.0.0.0:5000");

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);

      if (message.type === "stream-ready") {
        setStreamReady(true);
      }
    };

    return () => ws.close();
  }, []);

  const getIPAddress = async () => {
    const ipResponse = await _getAllIP();

    if (ipResponse?.status === 200) {
      const ipString = ipResponse.data.data.split("\n");
      setIpAddress(ipString);
    }
  };

  const handleCopy = (ipv4) => {
    const textToCopy = `http://${ipv4}:8084/cam`;
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(textToCopy)
        .then(() => {
          toast.success("Copied to clipboard!");
        })
        .catch((err) => {
          console.error("Error copying text: ", err);
        });
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = textToCopy;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      toast.success("Copied to clipboard!");
    }
  };

  // useInterval(() => {
  //   checkCamera();
  // }, 5000);

  useEffect(() => {
    checkCamera();
    const ws = new WebSocket("ws://0.0.0.0:5000");

    ws.onmessage = (event) => {
      const receivedData = JSON.parse(event.data);

      if (receivedData.type === "camera-changed") {
        // console.log("getting camera changed");
        checkCamera();
      }
    };

    return () => ws.close();
  }, []);

  const handleStream = async () => {
    if (!stream) {
      setStream(true);

      const data = {
        stream: true,
      };
      getIPAddress();
      toast.success("Starting Stream");
      const response = await _postStartStream({ data, cameraType });
    } else {
      setStreamReady(false);
      const data = {
        stream: !stream,
      };
      const response = await _postEndStream({ data, cameraType });

      if (response?.status === 500) {
        toast.error(response?.data?.data);
      } else {
        setStream(false);
        setStreamReady(false);
        toast.success(response?.data?.data);
      }
    }
  };
  const handlePlay = () => {
    setPlay(!play);
  };
  return (
    <div className={styles.container}>
      <div className={styles.stream}>
        <div className={styles.streamWindow}>
          {streamReady && play && (
            <img
              style={{ display: "block", margin: "auto" }}
              src="http://127.0.0.1:8084/cam"
              width="630"
              height="350"
              key={Date.now()}
            />
          )}
          {!streamReady && (
            <div style={{ color: "white", fontSize: "22px" }}>
              {" "}
              Start Live Stream{" "}
            </div>
          )}
        </div>

        <div className={styles.btn}>
          <div
            className={styles.cameraConnected}
            style={{ backgroundColor: cameraConnected ? "#18510A" : "#793636" }}
          >
            {cameraConnected ? (
              <>
                <MdCheckCircle
                  style={{
                    color: "rgb(51, 187, 51)",
                    fontSize: "20px",
                    paddingRight: "5px",
                  }}
                />
                Camera Connected
              </>
            ) : (
              <>
                <MdCancel
                  style={{
                    color: "rgb(255, 60, 0)",
                    fontSize: "20px",
                    paddingRight: "5px",
                  }}
                />
                Connect Camera
              </>
            )}{" "}
          </div>

          {cameraConnected ? (
            <div className={styles.downContainer}>
              <div className={styles.CameraButton}>
                <Tooltip title="Stream Start/Stop" placement="bottom">
                  <div
                    className={styles.button}
                    style={{ backgroundColor: stream ? "#C51E1D" : "#6EBB3B" }}
                    onClick={handleStream}
                    disable={isLoadingStream.toString()}
                  >
                    {isLoadingStream ? (
                      <div className={styles.loader} />
                    ) : stream ? (
                      <FaVideoSlash />
                    ) : (
                      <FaVideo />
                    )}
                  </div>
                </Tooltip>

                <Tooltip title="Play/Pause" placement="bottom">
                  <div
                    className={streamReady ? styles.button : styles.button2}
                    onClick={handlePlay}
                  >
                    {play ? (
                      <FaStop style={{ fontSize: "20px" }} />
                    ) : (
                      <FaPlay style={{ fontSize: "20px" }} />
                    )}
                  </div>
                </Tooltip>
              </div>

              {stream && (
                <div className={styles.ipAddressContainer}>
                  {ipAddres.map((ipv4, index) => (
                    <Tooltip title="Copy Link" placement="bottom">
                      <div
                        key={index}
                        className={styles.alert}
                        onClick={() => handleCopy(ipv4)}
                      >
                        <span>{`http://${ipv4}:8084/cam`}</span>
                      </div>
                    </Tooltip>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.CameraButton}>
              <div className={styles.button2}>
                <FaVideo style={{ color: "white", fontSize: "20px" }} />
              </div>

              <div className={styles.button2}>
                <FaPlay style={{ color: "white", fontSize: "20px" }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Stream;
