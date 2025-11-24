import { LoraDataContext } from "../../src/components/Context/LoraDataContext";
import Layout from "@/src/Layout";
import React, { useContext } from "react";
import styles from "./table.module.css";

const HealthData = () => {
  const { healthData } = useContext(LoraDataContext);

  const healthDevices = Array.isArray(healthData) ? healthData.flat() : [];

  return (
    <Layout>
      <div className={styles.dataContainer}>
        {healthDevices.length > 0 && (
          <div className={styles.tableWrapper}>
            <div className={styles.scrollableContainer}>
              <table className={styles.table}>
                <thead className={styles.head}>
                  <tr>
                    <th>Device ID</th>
                    <th>Timestamp</th>
                    <th>Heart Rate</th>
                    <th>Oxygen Level (SpO2)</th>
                    <th>Body Temperature</th>
                  </tr>
                </thead>
                <tbody>
                  {healthDevices.map((device, index) => {
                    const formattedDateTime = new Date(device.timestamp * 1000).toLocaleString();

                    return (
                      <tr
                        className={styles.row}
                        key={index}
                        style={{
                          backgroundColor: "#4A7198",
                        }}
                      >
                        <td className={styles.id}>{device.id}</td>
                        <td className={styles.timestamp}>{formattedDateTime}</td>
                        <td className={styles.heartRate}>{device.heart_rate}</td>
                        <td className={styles.SpO2}>{device.SpO2}</td>
                        <td className={styles.temperature}>{device.body_temperature}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {healthDevices.length === 0 && (
          <div className={styles.noData}>No Data available</div>
        )}
      </div>
    </Layout>
  );
};

export default HealthData;
