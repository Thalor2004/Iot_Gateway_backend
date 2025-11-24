import React, { useContext, useEffect, useState } from "react";
import styles from "./DeviceSelect.module.css";
import Tooltip from "@mui/material/Tooltip";
import { LoraDataContext } from "../../Context/LoraDataContext";

const DeviceSelect = ({ selectedDevice, setSelectedDevice }) => {
  const [deviceOption, setDeviceOption] = useState(false);
  const [isDefaultSet, setIsDefaultSet] = useState(false);
  const { allData, myMap, sensorStartTimestamp } = useContext(LoraDataContext);
  useEffect(() => {
    // setSelectedDevice();
    if (!isDefaultSet && allData?.length > 0) {
      for(let data of allData){
        if(myMap.current?.has(Number(data.id))){
          setSelectedDevice(Number(data.id));
          setIsDefaultSet(true);
        }
      }
      // setSelectedDevice(Number(allData[0].id));
      // setIsDefaultSet(true);
    }
    console.log("inside device select");
  }, [isDefaultSet, allData, setSelectedDevice]);

  return (
    <div className={styles.container}>
      <div
        className={`${styles.device} ${deviceOption ? styles.selected : ""}`}
      >
        {!deviceOption && (
          <Tooltip title="Select Device" placement="bottom">
            <div onClick={() => setDeviceOption((prev) => !prev)}>
              {selectedDevice ? selectedDevice : ""}
            </div>
          </Tooltip>
        )}
        {deviceOption && (
          <div className={styles.expand}>
            {allData
              ?.reduce((acc, field) => {
                if (!acc.some((f) => f.id === field.id) && myMap.current?.has(Number(field.id)) && sensorStartTimestamp.current?.get(Number(field.id)) <= field.timestamp) {
                  acc.push(field);
                }
                return acc;
              }, [])
              .map((field) => (
                <div
                  key={field.id}
                  className={styles.field}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDevice(Number(field.id));
                    setDeviceOption(false);
                  }}
                >
                  {field.id}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeviceSelect;
