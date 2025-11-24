import React, { useContext, useEffect, useState } from "react";
import styles from "./Operations.module.css";
import { PiMathOperationsFill } from "react-icons/pi";
import { LuSlidersHorizontal } from "react-icons/lu";
import {
  MdKeyboardArrowLeft,
  MdKeyboardArrowRight,
  MdOutlineFileDownload,
} from "react-icons/md";
import { AiOutlineClear } from "react-icons/ai";
import { GrSettingsOption } from "react-icons/gr";
import { toast } from "react-hot-toast";
import * as XLSX from "xlsx";
import Tooltip from "@mui/material/Tooltip";
import { LoraDataContext } from "../../Context/LoraDataContext";

const Operations = ({
  selectedDevice,
  allData,
  selectedField,
  operationType,
  marker1Value,
  marker2Value,
  alertAbove,
  alertBelow,
  setOperationType,
  setMarker1Value,
  setMarker2Value,
  setAlertAbove,
  setAlertBelow,
}) => {
  const [alertSetting, setAlertSetting] = useState(false);
  const [visible, setVisible] = useState(true);
  const [alertFilter, setAlertFilter] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [duplicate, setDuplicate] = useState([]);
  const { myMap } = useContext(LoraDataContext);

  const handleToggle = (type) => {
    setOperationType((prev) => (prev === type ? null : type));
  };

  useEffect(() => {
    // console.log("line 38 ",sensorDataMap["room"][sensorDataMap["room"].length - 1]);
    setAlerts((prevAlerts) => {
      const updatedAlerts = [...prevAlerts];
      alertFilter.forEach((filter) => {
        const { id, field, values, timeStamp } = filter;
        const sensorData =
          allData[allData.length - 1];
        // console.log("line 43 ",filter);

        if (filter.id == sensorData.id) {
          let value;
          if (field == "field1") value = sensorData.field1;
          else if (field == "field2") value = sensorData.field2;
          else if (field == "field3")
            value = sensorData.field3;

          if (
            Number(value) > Number(values.up) ||
            Number(value) < Number(values.down)
          ) {
            // console.log("Hello inside pushing");
            updatedAlerts.push({
              id,
              field,
              value,
              values,
              timeStamp: sensorData.timestamp,
              alertType: Number(value) > Number(values.up) ? "above" : "below",
            });
          }
        }
      });

      // console.log(updatedAlerts);
      return updatedAlerts;
    });
  }, [alertFilter, allData]);

  useEffect(() => {
    setDuplicate(alerts);
  }, [alerts]);

  const handleSaveAlert = () => {
    toast.success(
      `Sensor id: ${selectedDevice}, field: ${myMap.current?.get(selectedDevice)[selectedField]}, values: ${alertAbove} - ${alertBelow}`,
      {
        duration: 3000,
      }
    );

    const alertObject = {
      id: selectedDevice,
      field: selectedField,
      values: {
        up: alertAbove,
        down: alertBelow,
      },
      timeStamp: Date.now(),
    };

    setAlertFilter((prev) => {
      const existingIndex = prev.findIndex(
        (alert) =>
          alert.id == alertObject.id && alert.field == alertObject.field
      );
      if (
        existingIndex != -1 &&
        prev[existingIndex].values.up == alertObject.values.up &&
        prev[existingIndex].values.down == alertObject.values.down
      ) {
        return prev;
      }

      if (existingIndex != -1) {
        const updatedFilter = [...prev];
        updatedFilter.splice(existingIndex, 1, alertObject);
        return updatedFilter;
      } else return [...prev, alertObject];
    });
  };

  const handleRemoveAlert = () => {
    setAlertFilter((prev) =>
      prev.filter(
        (alert) => alert.id != selectedDevice || alert.field != selectedField
      )
    );
  };

  const handleClear = () => {
    setDuplicate([]);
    setAlerts([]);
  };
  const handleDownload = () => {
    const formattedData = alerts.map((alert) => ({
      ID: alert.id,
      Field: alert.field,
      Value: alert.value,
      "Upper Limit": alert.values.up,
      "Lower Limit": alert.values.down,
      Timestamp: new Date(alert.timeStamp * 1000).toLocaleString(),
      "Alert Type": alert.alertType,
    }));
    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Alerts");
    XLSX.writeFile(workbook, "alerts.xlsx");
  };

  return (
    <div className={styles.container}>
      <div className={styles.operations}>
        <PiMathOperationsFill className={styles.opscon} />
        <div className={styles.avg}>
          <input
            type="radio"
            checked={operationType === "Average"}
            onClick={() => handleToggle("Average")}
          />
          Avg
        </div>
        <div className={styles.peak}>
          <input
            type="radio"
            checked={operationType === "Peak Finder"}
            onClick={() => handleToggle("Peak Finder")}
          />
          Peak
        </div>
        <div className={styles.custom}>
          <input
            type="radio"
            checked={operationType === "Add Horizontal Marker"}
            onClick={() => handleToggle("Add Horizontal Marker")}
          />
          <LuSlidersHorizontal />
        </div>
      </div>
      {operationType === "Add Horizontal Marker" && (
        <div className={styles.hori}>
          <div className={styles.up}>
            <div
              className={styles.dec}
              onClick={() => {
                setMarker1Value((prev) => prev - 1);
              }}
            >
              <MdKeyboardArrowLeft />
            </div>
            <input
              className={styles.upinp}
              type="number"
              value={marker1Value}
              onChange={(e) => setMarker1Value(e.target.value)}
            />
            <div
              className={styles.inc}
              onClick={() => {
                setMarker1Value((prev) => +prev + 1);
              }}
            >
              <MdKeyboardArrowRight />
            </div>
          </div>
          <div className={styles.up}>
            <div
              className={styles.dec}
              onClick={() => {
                setMarker2Value((prev) => prev - 1);
              }}
            >
              <MdKeyboardArrowLeft />
            </div>
            <input
              className={styles.upinp}
              type="number"
              value={marker2Value}
              onChange={(e) => setMarker2Value(e.target.value)}
            />
            <div
              className={styles.inc}
              onClick={() => {
                setMarker2Value((prev) => +prev + 1);
              }}
            >
              <MdKeyboardArrowRight />
            </div>
          </div>
        </div>
      )}

      <div className={styles.alertContainer}>
        <div className={styles.row}>
          <div>Alerts</div>
          <div className={styles.alertRow}>
            <Tooltip title="Clear" placement="bottom">
              <div className={styles.settings} onClick={handleClear}>
                <AiOutlineClear />
              </div>
            </Tooltip>
            <Tooltip title="Download" placement="bottom">
              <div className={styles.settings} onClick={handleDownload}>
                <MdOutlineFileDownload />
              </div>
            </Tooltip>
            <Tooltip title="Setting" placement="bottom">
              <div
                className={styles.settings}
                onClick={() => {
                  setAlertSetting((prev) => !prev);
                  setVisible((prev) => !prev);
                }}
              >
                <GrSettingsOption />
              </div>
            </Tooltip>
          </div>
        </div>
        {alertSetting && !visible && (
          <div>
            <div className={styles.hori}>
              <div className={styles.up1}>
                <div
                  className={styles.dec}
                  onClick={() => {
                    setAlertAbove((prev) => prev - 1);
                  }}
                >
                  <MdKeyboardArrowLeft />
                </div>
                <input
                  className={styles.upinp1}
                  type="number"
                  value={alertAbove}
                  onChange={(e) => setAlertAbove(e.target.value)}
                />
                <div
                  className={styles.inc}
                  onClick={() => {
                    setAlertAbove((prev) => +prev + 1);
                  }}
                >
                  <MdKeyboardArrowRight />
                </div>
              </div>
              <div className={styles.up1}>
                <div
                  className={styles.dec}
                  onClick={() => {
                    setAlertBelow((prev) => prev - 1);
                  }}
                >
                  <MdKeyboardArrowLeft />
                </div>
                <input
                  className={styles.upinp1}
                  type="number"
                  value={alertBelow}
                  onChange={(e) => setAlertBelow(e.target.value)}
                />
                <div
                  className={styles.inc}
                  onClick={() => {
                    setAlertBelow((prev) => +prev + 1);
                  }}
                >
                  <MdKeyboardArrowRight />
                </div>
              </div>
            </div>
            <div className={styles.hori}>
              <div
                className={styles.settings2}
                onClick={() => {
                  handleRemoveAlert();
                  setAlertSetting(false);
                  setVisible(true);
                }}
              >
                Delete
              </div>
              <div
                className={styles.settings2}
                onClick={() => {
                  handleSaveAlert();
                  setAlertSetting(false);
                  setVisible(true);
                }}
              >
                Save
              </div>
            </div>
          </div>
        )}
        {visible && !alertSetting && (
          <div className={styles.alertSection}>
            <div className={styles.alerts}>
              {duplicate.map((alert, index) => (
                <div key={index} className={styles.alert}>
                  <span>
                    {new Date(alert.timeStamp * 1000).toLocaleString()}:
                  </span>
                  <span>
                    {`Node ${alert.id}, ${myMap.current?.get(alert.id)[alert.field]}: ${alert.value} ${
                      alert.alertType === "above" ? "exceeded" : "fell below"
                    } ${
                      alert.alertType === "above"
                        ? alert.values.up
                        : alert.values.down
                    }`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Operations;
