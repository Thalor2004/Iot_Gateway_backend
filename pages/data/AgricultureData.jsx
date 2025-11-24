import React, { useContext } from "react";
import Layout from "@/src/Layout";
import styles from "./table.module.css";
import { LoraDataContext } from "../../src/components/Context/LoraDataContext";

const AgricultureData = () => {
  const { agricultureData } = useContext(LoraDataContext);

  const agricultureDevices = Array.isArray(agricultureData)
    ? agricultureData.flat()
    : [];

  return (
    <Layout>
      <div className={styles.dataContainer}>
        {agricultureDevices.length > 0 && (
          <div className={styles.tableWrapper}>
            <div className={styles.scrollableContainer}>
              <table className={styles.table}>
                <thead className={styles.head}>
                  <tr>
                    <th>Device ID</th>
                    <th>Timestamp</th>
                    <th>Soil Salinity</th>
                    <th>Soil Temperature</th>
                    <th>Humidity</th>
                  </tr>
                </thead>
                <tbody>
                  {agricultureDevices.map((device, index) => {
                    const formattedDateTime = new Date(
                      device.timestamp * 1000
                    ).toLocaleString();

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
                        <td className={styles.lightIntensity}>
                          {device.soil_salinity}
                        </td>
                        <td className={styles.temperature}>
                          {device.soil_temperature}
                        </td>
                        <td className={styles.humidity}>{device.humidity}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {agricultureDevices.length === 0 && (
          <div className={styles.noData}>No Data available</div>
        )}
      </div>
    </Layout>
  );
};

export default AgricultureData;
