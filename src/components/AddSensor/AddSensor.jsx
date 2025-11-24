import React, { useState, useEffect, useContext } from 'react';
import styles from './AddSensor.module.css';
import { Trash2 } from 'lucide-react';
import { useApiFunctions } from '@/src/api/api';
import toast from 'react-hot-toast';
import { LoraDataContext } from '../Context/LoraDataContext';
import dayjs from "dayjs";

export default function AddSensor() {
  const { _postSensorData, _getSensors, _deleteSensorById } = useApiFunctions();
  const {sensorIds, myMap, sensorStartTimestamp} = useContext(LoraDataContext);
  const [sensors, setSensors] = useState([]);
  const [formValues, setFormValues] = useState({ name: '', id: '', field1: '', field2: '', field3: '' });
  const [loadingList, setLoadingList] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  const loadSensors = async () => {
    setLoadingList(true);
    try {
      const response = await _getSensors();

      if(response.status == 503){
        toast.error("Backend not connected");
      }else if(response.status == 500){
        toast.error(response.message);
      }else{
        setSensors(response?.data?.data);
      }
      // console.log(response?.data?.data);
    } catch (err) {
      console.log(err);
      toast.error("Please check Connectivity get")
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadSensors();

    console.log("inside");

  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormValues(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoadingAction(true);
    try {
      const response = await _postSensorData(formValues.id, formValues);
      // console.log(response);
      // await loadSensors();
      if(response.status === 201){
        toast.success(response.data.msg);
        setFormValues({ name: '', id: '', field1: '', field2: '', field3: '' });
        if(sensorIds.current) sensorIds.current.push(Number(formValues.id));
        else{
          const arr = [Number(formValues.id)];
          sensorIds.current = arr;
        }
        // if(!myMap.current){
        //   myMap.current = {[Number(formValues.id)] : formValues};
        // }else{
        //   myMap.current[Number(formValues.id)] = formValues;
        // }
        myMap.current.set(Number(formValues.id), formValues);
        sensorStartTimestamp.current.set(Number(formValues.id), dayjs().unix());
        await loadSensors();
      }else{
        if(response?.response?.data?.msg?.code == 11000){
          toast.error(`Sensor id ${formValues.id} is already in use`);
        }else{
          toast.error(response.message);
        }
      }
    } catch (err) {
      console.log(err);
      toast.error('Please Check Conectivity add');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDelete = async (id) => {
    // if (!window.confirm('Delete this sensor?')) return;
    setLoadingAction(true);
    console.log(id);
    try {
      const response = await _deleteSensorById(id);
      console.log(response);
      if(response.status === 200){
        toast.success(response.data.msg);
        const arr = sensorIds.current;
        sensorIds.current = arr.filter(item => item != id);
        // myMap.current?.filter((key, value) => key != Number(id));
        myMap.current?.delete(Number(id));
        await loadSensors();
      }else{
        if(response?.response?.data?.msg?.code){
          toast.error("Unable to Delete");
        }else{
          toast.error(response.message);
        }
      }
    } catch (err) {
      console.log(err);
      toast.error('Please Check Conectivity delete');
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <div className={styles.container}>
      <section className={styles.card}>
        <h2 className={styles.heading}>Saved Sensors</h2>
        <div className={styles.separator} />
        {loadingList ? (
          <p className={styles.loading}>Loading sensors...</p>
        ) : sensors?.length === 0 ? (
          <p className={styles.empty}>No sensors found.</p>
        ) : (
          <ul className={styles.sensorList}>
            {sensors?.map(sensor => (
              <li key={sensor._id} className={styles.sensorItem}>
                <div className={styles.sensorInfo}>
                  <span className={styles.sensorName}>{sensor.payload.name}</span>
                  <span className={styles.sensorId}>ID: {sensor.payload.id}</span>
                </div>
                <button
                  className={styles.deleteBtn}
                  onClick={() => handleDelete(sensor.payload.id)}
                  disabled={loadingAction}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Add Sensor</h2>
        <div className={styles.separator} />
        <form onSubmit={handleSubmit} className={styles.form}>
          {['name', 'id', 'field1', 'field2', 'field3'].map(key => (
            <div key={key} className={styles.inputGroup}>
              {/* <label htmlFor={key} className={styles.label}>
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </label> */}
              <input
                id={key}
                name={key}
                type={key == 'id' ? 'number' : 'string'}
                min={key == 'id' ? 0 : ''}
                max={key == 'id' ? 99 : ''}
                value={formValues[key]}
                onChange={handleChange}
                className={styles.input}
                required
                disabled={loadingAction}
                placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
              />
            </div>
          ))}
          <button type="submit" className={styles.submitBtn} disabled={loadingAction}>
            {loadingAction ? 'Saving...' : 'Add Sensor'}
          </button>
        </form>
      </section>
    </div>
  );
}
