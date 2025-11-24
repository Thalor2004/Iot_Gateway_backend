import { useApiConfig } from './config';
import axios from 'axios';

const handleError = (error) => {
  if (error?.response) {
    console.error('Error response data:', error.response.data);
    console.error('Error response status:', error.response.status);
    console.error('Error response headers:', error.response.headers);
  } else if (error?.request) {
    console.error('No response received:', error.request);
  } else {
    console.error('Error setting up request:', error.message);
  }
};

export const useApiFunctions = () => {
  const API_CONFIG = useApiConfig();

  const _getLoraDevices = async () => {
    try {
      const response = await axios.get(API_CONFIG.BASE_URL + API_CONFIG.GET_LORA_DEVICES);
      return response;
    } catch (error) {
      handleError(error);
    }
  };

  const _getWifiDevices = async () => {
    try {
      const response = await axios.get(API_CONFIG.BASE_URL + API_CONFIG.GET_WIFI_DEVICES);
      return response;
    } catch (error) {
      handleError(error);
    }
  };

  const _getNetStatus = async () => {
    try {
      const response = await axios.get(API_CONFIG.BASE_URL + API_CONFIG.GET_NET_STATUS);
      return response;
    } catch (error) {
      handleError(error);
    }
  };

  const _postUpdateCredentials = async (data) => {
    try {
      const response = await axios.post(
        API_CONFIG.BASE_URL + API_CONFIG.UPDATE_CREDENTIALS,
        data,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      return response;
    } catch (error) {
      handleError(error);
    }
  };

  const _postToggleHotspot = async (data) => {
    try {
      const response = await axios.post(
        API_CONFIG.BASE_URL + API_CONFIG.TOGGLE_HOTSPOT,
        data,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      return response;
    } catch (error) {
      handleError(error);
    }
  };

  const _postStartLora = async (data) => {
    try {
      const response = await axios.post(
        API_CONFIG.BASE_URL + API_CONFIG.START_LORA,
        data,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      return response;
    } catch (error) {
      return error;
      handleError(error);
    }
  };

  const _postStartStream = async (data) => {
    try {
      const response = await axios.post(
        API_CONFIG.BASE_URL + API_CONFIG.START_STREAM,
        data,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      return response;
    } catch (error) {
      return error;
      handleError(error);
    }
  };

  const _postEndStream = async (data) => {
    try {
      const response = await axios.post(
        API_CONFIG.BASE_URL + API_CONFIG.END_STREAM,
        data,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      return response;
    } catch (error) {
      return error?.response;
      handleError(error);
    }
  };

  const _getAllCamera = async () => {
    try{
      const response = await axios.get(
        API_CONFIG.BASE_URL + API_CONFIG.GET_ALL_CAMERA,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      return response;
    }catch(error){
      return error.response;
      handleError(error);
    }
  }

  const _getAllIP = async () => {
    try{
      const response = await axios.get(
        API_CONFIG.BASE_URL + API_CONFIG.GET_ALL_IP,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      return response;
    }catch(error){
      return error.response;
      handleError(error);
    }
  }

  const _postSensorData = async (id, payload = null) => {
    try{
      const body = {id, payload};
      const response = await axios.post(
        API_CONFIG.BASE_URL + API_CONFIG.POST_SENSOR_DATA,
        body,
        {
          headers: {'Content-Type' : 'application/json'},
        },
      );

      return response;

    }catch(error){
      return error;
    }
  }

  const _deleteSensorById = async (id) => {
    try{
      const body = id;
      const url = `${API_CONFIG.BASE_URL}${API_CONFIG.DELETE_SENSOR_BY_ID}/${encodeURIComponent(id)}`;
      const response = await axios.delete(url,
        body,
        {
          headers: {'Content-Type' : 'application/json'},
        },
      );
      return response;
    }catch(error){
      return error;
    }
  }

  const _getSensors = async () => {
    try{
      const response = await axios.get(API_CONFIG.BASE_URL + API_CONFIG.GET_SENSORS);
      //console.log("api response");
      return response;
    }catch(error){
      return {error, status: 503};
    }
  }

  return {
    _getLoraDevices,
    _getWifiDevices,
    _getNetStatus,
    _postUpdateCredentials,
    _postToggleHotspot,
    _postStartLora,
    _postStartStream,
    _postEndStream,
    _getAllCamera,
    _getAllIP,
    _postSensorData,
    _getSensors,
    _deleteSensorById,
  };
};
