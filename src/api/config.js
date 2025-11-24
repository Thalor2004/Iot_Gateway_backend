import { useContext } from 'react';
import { BackendUrlContext } from '../AddressContext/BackendUrl';

export const useApiConfig = () => {
  //const { baseUrl } = useContext(BackendUrlContext);
  const { baseUrl } = useContext(BackendUrlContext);

  // console.log("baseurl config", baseUrl);

  return {
    BASE_URL: `http://${baseUrl}:5000`,
    GET_LORA_DEVICES: '/api/getLoraDevices', 
    GET_WIFI_DEVICES: '/api/getWifiDevices', 
    GET_NET_STATUS: '/api/getNetStatus', 
    UPDATE_CREDENTIALS: '/api/update-credentials', 
    TOGGLE_HOTSPOT: '/api/toggle-hotspot', 
    START_LORA: '/api/start-lora', 
    START_STREAM: '/api/startStream', 
    END_STREAM: '/api/endStream',
    GET_ALL_CAMERA : '/api/get-camera',
    GET_ALL_IP : '/api/get-ip',
    POST_SENSOR_DATA: '/api/postSensorData',
    GET_SENSORS : '/api/getSensors',
    DELETE_SENSOR_BY_ID : '/api/delete-sensor-byId',
  };
};
