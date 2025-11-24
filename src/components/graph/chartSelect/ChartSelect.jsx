import React, { useState } from "react";
import { AiOutlineLineChart, AiOutlineDotChart } from "react-icons/ai";
import styles from "./ChartSelect.module.css";
import Tooltip from "@mui/material/Tooltip";

const ChartSelect = ({ setChartType, chartType }) => {
  const [selectChartOption, setSelectChartOption] = useState(false);

  return (
    <div className={styles.container}>
      <Tooltip title="Select Chart" placement="bottom">
        <div
          className={`${styles.chart} ${
            selectChartOption ? styles.selected : ""
          }`}
          onClick={() => setSelectChartOption((prev) => !prev)}
        >
          {selectChartOption ? (
            <>
              <div className={styles.eachChart}>
                <AiOutlineLineChart
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectChartOption(false);
                    setChartType("line");
                  }}
                />
              </div>
              <div className={styles.eachChart}>
                <AiOutlineDotChart
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectChartOption(false);
                    setChartType("scatter");
                  }}
                />
              </div>
            </>
          ) : chartType === "line" ? (
            <AiOutlineLineChart />
          ) : (
            <AiOutlineDotChart />
          )}
        </div>
      </Tooltip>
    </div>
  );
};

export default ChartSelect;
