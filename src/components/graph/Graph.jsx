import React, { useContext, useEffect, useState } from "react";
import { LoraDataContext } from "../Context/LoraDataContext";
import { Line, Scatter } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import dayjs from "dayjs";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import styles from "./Graph.module.css";

import {
  LiaTemperatureHighSolid,
  LiaTemperatureLowSolid,
} from "react-icons/lia";
import { IoWaterOutline, IoWater } from "react-icons/io5";
import { MdOutlineLightMode } from "react-icons/md";
import ChartSelect from "./chartSelect/ChartSelect";
import DeviceSelect from "./deviceSelect/DeviceSelect";
import TimeFrame from "./timeFrame/TimeFrame";
import Operations from "./operations/Operations";
import { default as MuiTooltip } from "@mui/material/Tooltip";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const averageLabelPlugin = {
  id: "averageLabelPlugin",
  afterDatasetsDraw(chart) {
    const {
      ctx,
      scales: { x, y },
    } = chart;
    const datasetIndex = 1;
    const dataset = chart.data.datasets[datasetIndex];

    if (!dataset) return;

    const yValue = dataset.data[0];
    const xPosition = x.right - 40;
    const yPosition = y.getPixelForValue(yValue);

    ctx.save();
    ctx.font = "bold 12px Arial";
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.fillRect(xPosition - 40, yPosition - 12, 80, 20);
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillText(`Avg: ${yValue}`, xPosition - 35, yPosition);
    ctx.restore();
  },
};

const markerLabelPlugin = {
  id: "markerLabelPlugin",
  afterDatasetsDraw(chart) {
    const {
      ctx,
      scales: { x, y },
    } = chart;
    const datasets = chart.data.datasets;
    const markerDatasets = datasets.filter((dataset) =>
      dataset.label.startsWith("Marker")
    );

    ctx.save();
    ctx.font = "bold 12px Arial";

    markerDatasets.forEach((dataset) => {
      const yValue = dataset.data[0];
      const pointsAboveOrBelow = dataset.label.includes("Above")
        ? dataset.label.split("Above: ")[1]
        : dataset.label.split("Below: ")[1];

      const xPosition = x.right - 40;
      const yPosition = y.getPixelForValue(yValue);

      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.fillRect(xPosition - 40, yPosition - 12, 80, 20);

      ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
      ctx.fillText(`${pointsAboveOrBelow} points`, xPosition - 35, yPosition);
    });

    ctx.restore();
  },
};

const Graph = () => {
  const { allData, myMap, sensorStartTimestamp } = useContext(LoraDataContext);
  const [selectedField, setSelectedField] = useState("field1");
  const [timeFrame, setTimeFrame] = useState("1hr");
  const [chartType, setChartType] = useState("line");
  const [operationType, setOperationType] = useState("select");
  const [marker1Value, setMarker1Value] = useState("70");
  const [marker2Value, setMarker2Value] = useState("50");
  const [alertAbove, setAlertAbove] = useState("70");
  const [alertBelow, setAlertBelow] = useState("50");
  const [selectedDevice, setSelectedDevice] = useState();

  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  ChartJS.register(averageLabelPlugin, markerLabelPlugin);

  const filterDataByTimeFrame = () => {
    const now = dayjs();
    let startTimestamp;

    if (timeFrame === "custom" && startTime && endTime) {
      startTimestamp = dayjs(startTime).unix();
      const endTimestamp = dayjs(endTime).unix();
      return allData.filter(
        (data) =>
          data.timestamp >= startTimestamp &&
          data.timestamp <= endTimestamp &&
          data.id == selectedDevice
      );
    }

    switch (timeFrame) {
      case "1hr":
        startTimestamp = now.subtract(1, "hour").unix();
        break;
      case "2hr":
        startTimestamp = now.subtract(2, "hour").unix();
        break;
      default:
        startTimestamp = 0;
        break;
    }
    return allData.filter(
      (data) => data.timestamp >= startTimestamp && data.id == selectedDevice && data.timestamp >= sensorStartTimestamp.current?.get(selectedDevice)
    );
  };

  const filteredData = filterDataByTimeFrame();

  const calculateAverage = (data, field) => {
    const sum = data.reduce((acc, item) => acc + parseFloat(item[field]), 0);
    return (sum / data.length).toFixed(2) || 0;
  };

  const findPeakPoint = (data, field) => {
    return data.reduce(
      (max, item) =>
        item[field] > max.value
          ? { value: item[field], timestamp: item.timestamp }
          : max,
      { value: -Infinity, timestamp: null }
    );
  };

  const aboveMarker = (data, field) => {
    return data.reduce(
      (sum, item) => (item[field] > marker1Value ? sum + 1 : sum),
      0
    );
  };

  const belowMarker = (data, field) => {
    return data.reduce(
      (sum, item) => (item[field] < marker2Value ? sum + 1 : sum),
      0
    );
  };

  const averageValue = calculateAverage(filteredData, selectedField);
  const peakPoint = findPeakPoint(filteredData, selectedField);
  const pointsAboveMarker = aboveMarker(filteredData, selectedField);
  const pointsBelowMarker = belowMarker(filteredData, selectedField);

  const chartData = {
    labels: filteredData.map((data) =>
      dayjs.unix(data.timestamp).format("HH:mm:ss")
    ),
    datasets: [
      {
        label: `${myMap.current && myMap.current?.get(selectedDevice) ? myMap.current?.get(selectedDevice)[selectedField] : ''} over time `,
        data:
          chartType === "scatter"
            ? filteredData.map((data) => ({
                x: new Date(data.timestamp * 1000),
                y: parseFloat(data[selectedField]),
              }))
            : filteredData.map((data) => parseFloat(data[selectedField])),
        borderColor: "rgba(243,111,65,1)",
        backgroundColor: "rgba(243,111,65,0.4)",
        pointRadius: 5,
        fill: false,
        showLine: chartType !== "scatter",
      },
      ...(operationType === "Average"
        ? [
            {
              label: "Average",
              data: filteredData.map(() => averageValue),
              borderColor: "rgba(255,0,0,1)",
              borderDash: [10, 5],
              pointRadius: 0,
            },
          ]
        : []),
      ...(operationType === "Peak Finder" && peakPoint.timestamp
        ? [
            {
              label: "Peak Point",
              data: [
                {
                  x: dayjs.unix(peakPoint.timestamp).toDate(),
                  y: peakPoint.value,
                },
              ],
              borderColor: "rgba(255,165,0,1)",
              backgroundColor: "rgba(255,165,0,1)",
              pointRadius: 8,
              type: "scatter",
              showLine: false,
            },
          ]
        : []),
      ...(operationType === "Add Horizontal Marker"
        ? [
            {
              label: `Marker 1 (${marker1Value}) - Above: ${pointsAboveMarker}`,
              data: filteredData.map(() => marker1Value),
              borderColor: "rgba(255,0,0,0.6)",
              borderDash: [5, 5],
              pointRadius: 0,
              fill: false,
            },
            {
              label: `Marker 2 (${marker2Value}) - Below: ${pointsBelowMarker}`,
              data: filteredData.map(() => marker2Value),
              borderColor: "rgba(0,0,255,0.6)",
              borderDash: [5, 5],
              pointRadius: 0,
              fill: false,
            },
          ]
        : []),
    ],
  };

  const options = {
    plugins: {
      tooltip: {
        enabled: true,
        multiKeyBackground : "rgba(0, 0, 0, 0.8)",
      },
      legend: {
        display: true,
        labels: {
          color: "white",
        },
      },
    },
    scales: {
      x: {
        type: "category",
        grid: {
          color: "#191919",
        },
        title: {
          display: true,
          text: "Time",
          color: "white",
        },
        ticks: {
          color: "white",
        },
      },
      y: {
        grid: {
          color: "#191919",
        },
        title: {
          display: true,
          text: `${myMap.current && myMap.current?.get(selectedDevice) ? myMap.current?.get(selectedDevice)[selectedField] : ''}`,
          color: "white",
        },
        ticks: {
          color: "white",
        },
      },
    },
    animation: {
      duration: 0,
      easing: "linear",
    },
  };

  return (
    <div className={styles.container}>
      <div className={styles.user}>
        <div className={styles.userSection}>
          <div className={styles.selectUtils}>
            <MuiTooltip title={`${myMap.current ? myMap.current?.get(selectedDevice)?.field1 : ''}`} placement="bottom">
              <div
                className={`${styles.light} ${
                  selectedField === "field1" ? styles.selected : ""
                }`}
                onClick={() => {
                  // console.log("map", myMap, myMap.current.get(99));
                  // console.log("timestamp map", sensorStartTimestamp);
                  setSelectedField("field1");
                }}
              >
                <MdOutlineLightMode
                  className={
                    selectedField === "field1" ? styles.rotate : ""
                  }
                />
              </div>
            </MuiTooltip>
            <MuiTooltip title={`${myMap.current ? myMap.current?.get(selectedDevice)?.field2: ''}`} placement="bottom">
              <div
                className={`${styles.humid} ${
                  selectedField === "field2" ? styles.selected : ""
                }`}
                onClick={() => {
                  setSelectedField("field2");
                }}
              >
                {selectedField === "field2" ? (
                  <IoWater className={styles.animate} />
                ) : (
                  <IoWaterOutline />
                )}
              </div>
            </MuiTooltip>
            <MuiTooltip title={`${myMap.current ? myMap.current?.get(selectedDevice)?.field3 : ''}`} placement="bottom">
              <div
                className={`${styles.temp} ${
                  selectedField === "field3" ? styles.selected : ""
                }`}
                onClick={() => {
                  setSelectedField("field3");
                }}
              >
                {selectedField === "field3" ? (
                  <LiaTemperatureHighSolid className={styles.animate} />
                ) : (
                  <LiaTemperatureLowSolid />
                )}
              </div>
            </MuiTooltip>

            <DeviceSelect
              selectedDevice={selectedDevice}
              setSelectedDevice={setSelectedDevice}
            />
            <ChartSelect setChartType={setChartType} chartType={chartType} />
          </div>
          <TimeFrame
            timeFrame={timeFrame}
            setTimeFrame={setTimeFrame}
            startTime={startTime}
            setStartTime={setStartTime}
            endTime={endTime}
            setEndTime={setEndTime}
          />

          <Operations
            selectedDevice={selectedDevice}
            allData={allData}
            selectedField={selectedField}
            operationType={operationType}
            marker1Value={marker1Value}
            marker2Value={marker2Value}
            alertAbove={alertAbove}
            alertBelow={alertBelow}
            setOperationType={setOperationType}
            setMarker1Value={setMarker1Value}
            setMarker2Value={setMarker2Value}
            setAlertAbove={setAlertAbove}
            setAlertBelow={setAlertBelow}
          />
        </div>
      </div>
      <div className={styles.graph}>
        <div className={styles.graphSection}>
          {chartType === "line" && <Line data={chartData} options={options} />}
          {chartType === "scatter" && (
            <Scatter data={chartData} options={options} />
          )}
        </div>
      </div>
    </div>
  );
};

export default Graph;
