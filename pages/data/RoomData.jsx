import { LoraDataContext } from "../../src/components/Context/LoraDataContext";
import Layout from "@/src/Layout";
import React, { useContext, useState } from "react";
import styles from "./table.module.css";
import DeviceSelect from "@/src/components/graph/deviceSelect/DeviceSelect";

const RoomData = () => {
  const { allData, myMap, sensorStartTimestamp, selectedDevice, setSelectedDevice } = useContext(LoraDataContext);

  const roomDevices = Array.isArray(allData) ? allData.flat() : [];

  const filterDataByTimeFrame = () => {

    return allData.filter(
      (data) => data.id == selectedDevice && data.timestamp >= sensorStartTimestamp.current?.get(selectedDevice)
    );
  };

  const filteredData = filterDataByTimeFrame();

  return (
    <Layout>
      <div className={styles.dataContainer}>
        {/* <span className={styles.span} >
          <DeviceSelect
            selectedDevice={selectedDevice}
            setSelectedDevice={setSelectedDevice}
          />
        </span> */}
        {roomDevices.length > 0 && (
          <div className={styles.tableWrapper}>
            <div className={styles.scrollableContainer}>
              <table className={styles.table}>
                <thead className={styles.head}>
                  <tr>
                    <th>Device ID</th>
                    <th>Timestamp</th>
                    <th>{myMap.current?.get(selectedDevice)?.field1}</th>
                    <th>{myMap.current?.get(selectedDevice)?.field2}</th>
                    <th>{myMap.current?.get(selectedDevice)?.field3}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((device, index) => {
                    const formattedDateTime = new Date(device.timestamp * 1000).toLocaleString();

                    if(device.id != selectedDevice) return;

                    return (
                      <tr
                        className={styles.row}
                        key={index}
                        style={{
                          backgroundColor: "#0D0C0E",
                        }}
                      >
                        <td className={styles.id}>{device.id}</td>
                        <td className={styles.timestamp}>{formattedDateTime}</td>
                        <td className={styles.temperature}>{device.field1}</td>
                        <td className={styles.lightIntensity}>{device.field2}</td>
                        <td className={styles.humidity}>{device.field3}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {roomDevices.length === 0 && (
          <div className={styles.noData}>No Data available</div>
        )}
      </div>
    </Layout>
  );
};

export default RoomData;
