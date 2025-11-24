import React, { useState } from "react";
import styles from "./TimeFrame.module.css";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { MdAccessTime, MdDisplaySettings } from "react-icons/md";
import Tooltip from "@mui/material/Tooltip";

const TimeFrame = ({
  timeFrame,
  setTimeFrame,
  startTime,
  setStartTime,
  endTime,
  setEndTime,
}) => {
  const [visible, setVisible] = useState(false);
  const mp = [
    "1hr",
    "2hr",
    <MdDisplaySettings values="custom" className={styles.clock2} />,
  ];
  return (
    <div className={styles.container}>
      <div className={styles.row1}>
        <MdAccessTime className={styles.clock1} />

        <div className={styles.select}>
          {mp.map((time, index) => {
            return (
              <Tooltip title="Select Time" placement="bottom">
                <div
                  key={index}
                  className={styles.eachTime}
                  style={{
                    backgroundColor:
                      timeFrame == time || time?.props?.values == timeFrame
                        ? "#F36F41"
                        : "#0A090A",
                  }}
                  onClick={() => {
                    if (time == "1hr") {
                      setTimeFrame("1hr");
                    } else if (time == "2hr") {
                      setTimeFrame("2hr");
                    } else {
                      setVisible((prev) => !prev);
                      setTimeFrame("custom");
                    }
                  }}
                >
                  {time}
                </div>
              </Tooltip>
            );
          })}
        </div>
      </div>
      {timeFrame === "custom" && visible && (
        <div className={styles.custom}>
          <DatePicker
            className={styles.datePicker}
            selected={startTime}
            onChange={(date) => setStartTime(date)}
            showTimeSelect
            dateFormat="Pp"
            placeholderText="Start Time"
            style={{ color: "white" }}
          />

          <DatePicker
            className={styles.datePicker}
            selected={endTime}
            onChange={(date) => setEndTime(date)}
            showTimeSelect
            dateFormat="Pp"
            placeholderText="End Time"
            style={{ color: "white" }}
          />
        </div>
      )}
    </div>
  );
};

export default TimeFrame;
