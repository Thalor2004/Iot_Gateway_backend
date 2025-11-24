import React, { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import styles from "./Navbar.module.css";
import {
  MdOutlinePhotoCamera,
  MdOutlineSignalCellularAlt,
  MdOutlineSpaceDashboard,
  MdOutlineSettings,
  MdOutlineSensors,
} from "react-icons/md";
import { BsFillDeviceSsdFill } from "react-icons/bs";
import { LuDroplets } from "react-icons/lu";
import { RiSignalTowerFill } from "react-icons/ri";
import {
  FiDatabase,
  FiDownload,
  FiMonitor,
  FiUploadCloud,
} from "react-icons/fi";
import { LoraDataContext } from "../Context/LoraDataContext";
import axios from "axios";
import * as XLSX from "xlsx";
import Credential from "./Credential/Credential";
import { useApiFunctions } from "@/src/api/api";
import { toast } from "react-hot-toast";
import Image from "next/image";
import Tooltip from "@mui/material/Tooltip";
import DeviceSelect from "../graph/deviceSelect/DeviceSelect";

const useInterval = (callback, delay) => {
  const savedCallback = useRef();

  // Remember the latest callback.
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval.
  useEffect(() => {
    function tick() {
      savedCallback.current();
    }
    if (delay !== null) {
      let id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
};

const Navbar = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingToggle, setIsLoadingToggle] = useState(false);
  const [isHotspotOn, setIsHotspotOn] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLora, setLora] = useState(false);
  // const [selectedTable, setSelectedTable] = useState("table3");
  const {
    agricultureData,
    healthData,
    roomData,
    upload,
    setUpload,
    setFirebaseURL,
    firebaseURL,
    setLoraStatus,
    selectedDevice,
    setSelectedDevice
  } = useContext(LoraDataContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [configureInput, setConfigureInput] = useState(false);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  const {
    _getNetStatus,
    _postStartLora,
    _postToggleHotspot,
    _postUpdateCredentials,
  } = useApiFunctions();

  useEffect(() => {
    if (router.pathname.includes("/data/AgricultureData")) {
      setSelectedTable("table1");
    } else if (router.pathname.includes("/data/HealthData")) {
      setSelectedTable("table2");
    } else if (router.pathname.includes("/data/RoomData")) {
      setSelectedTable("table3");
    }
  }, [router.pathname]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedIsHotspotOn = sessionStorage.getItem("isHotspotOn");
      setIsHotspotOn(storedIsHotspotOn ? JSON.parse(storedIsHotspotOn) : false);

      const storedIsConnected = sessionStorage.getItem("isConnected");
      setIsConnected(storedIsConnected ? JSON.parse(storedIsConnected) : false);

      const storedIsLora = sessionStorage.getItem("isLora");
      setLora(storedIsLora ? JSON.parse(storedIsLora) : false);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("isHotspotOn", JSON.stringify(isHotspotOn));
    }
  }, [isHotspotOn]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("isConnected", JSON.stringify(isConnected));
    }
  }, [isConnected]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("isLora", JSON.stringify(isLora));
    }
  }, [isLora]);

  // Fetch net status at an interval
  useInterval(async () => {
    try {
      const response = await _getNetStatus();
      if (response?.data?.isConnected) {
        setIsConnected(response?.data?.isConnected);
      }
      // console.log(response?.data?.isConnected);
      // console.log("isconnected", isConnected);
    } catch (e) {
      setIsConnected(false);
      // console.log("Error from getNetStatus api : ", e);
    }
  }, 3000);

  const openModal = () => {
    setIsMenuOpen(false);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
  };

  const isActiveLink = (href) => {
    return router.pathname === href;
  };

  const isActiveTable = (href) => {
    return router.pathname.startsWith(href);
  };

  const uploadToCloud = () => {
    if (isLora === false) {
      toast.error("Turn On Lora");
      return;
    }
    setUpload((prev) => !prev);
  };

  const exportToExcel = () => {
    const exportData = (deviceData, sheetName, fileName, formatFields) => {
      const data = Array.isArray(deviceData) ? deviceData.flat() : [];

      if (data.length === 0) return;

      const formattedData = data.map((device) => formatFields(device));
      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      XLSX.writeFile(workbook, fileName);
    };

    const formatAgricultureData = (device) => ({
      id: device.id,
      timestamp: new Date(device.timestamp * 1000).toLocaleString(),
      soil_salinity: device.soil_salinity,
      soil_temperature: device.soil_temperature,
      humidity: device.humidity,
    });

    const formatHealthData = (device) => ({
      id: device.id,
      timestamp: new Date(device.timestamp * 1000).toLocaleString(),
      heart_rate: device.heart_rate,
      SpO2: device.SpO2,
      body_temperature: device.body_temperature,
    });

    const formatRoomData = (device) => ({
      id: device.id,
      timestamp: new Date(device.timestamp * 1000).toLocaleString(),
      temperature: device.temperature,
      humidity: device.humidity,
      light_intensity: device.light_intensity,
    });

    exportData(roomData, "RoomData", "room_data.xlsx", formatRoomData);
  };

  const handleFormSubmit = async (ssid, password) => {
    setIsLoading(true);

    // console.log("getting credential at navbar", ssid, password, ip);

    const data = {
      ssid: ssid,
      password: password,
    };

    const response = await _postUpdateCredentials(data);
    // console.log("Success:", response?.data);
    if (response?.data?.result) {
      setIsHotspotOn(!isHotspotOn);
    }
    setModalOpen(false);
    setIsLoading(false);
  };

  const toggleHotspot = async () => {
    setIsLoadingToggle(true);

    const data = {
      isHotspotOn: !isHotspotOn,
    };

    const response = await _postToggleHotspot(data);
    // console.log("Success:", response?.data);
    setIsHotspotOn(!isHotspotOn);
    setIsLoadingToggle(false);
  };

  const handleLora = async () => {
    const data = {
      isLora: !isLora,
    };

    let res;

    try {
      isLora
        ? toast.success("LoRa receiver stopped")
        : toast.success("LoRa receiver started");
      if (isLora) {
        setLoraStatus({ devices: [] });
      }
      setLora(!isLora);
      res = await _postStartLora(data);
    } catch (e) {
      toast.error("Failed to operate LoRa receiver");
    } finally {
      if (res?.response?.data?.data) {
        toast.dismiss();
        toast.error(res?.response?.data?.data);
        setLora(isLora);
      }
    }
  };

  const handleConfigureButton = () => {
    setConfigureInput(!configureInput);
  };

  const handleConfigureInput = (e) => {
    // console.log(e.target.value);
    setFirebaseURL(e.target.value);
    console.log("data.jsx", firebaseURL);
  };

  return (
    <>
      <nav className={styles.navbar}>
        <div>
          <img src="/.DashImage/favicon.ico" alt="Logo" />
        </div>
        <div className={styles.flexGrow}>
          <div className={styles.connect}>
            <MdOutlineSignalCellularAlt
              style={{
                fontSize: "25",
                color: isConnected ? "#F36F41" : "white",
              }}
            />
          </div>
          <ul className={styles.selectul}>
            <Tooltip title="Home" placement="bottom">
              <li className={styles.selectli}>
                <Link legacyBehavior href="/">
                  <a className={styles.link}>
                    <MdOutlineSpaceDashboard
                      style={{
                        fontSize: "26",
                        marginTop: "3vh",
                        color: isActiveLink("/") ? "#FFFFFF" : "#7D7D7D",
                      }}
                    />
                    <div
                      style={{
                        width: "100%",
                        background: isActiveLink("/") ? "#F36F41" : "#141317",
                        height: "1vh",
                        marginTop: "1.5vh",
                        borderRadius: "4px",
                      }}
                    ></div>
                  </a>
                </Link>
              </li>
            </Tooltip>
            <Tooltip title="Data" placement="bottom">
              <li className={styles.selectli}>
                <Link legacyBehavior href="/data">
                  <a className={styles.link}>
                    <FiDatabase
                      style={{
                        fontSize: "24",
                        marginTop: "3vh",
                        color: isActiveTable("/data") ? "#FFFFFF" : "#7D7D7D",
                      }}
                    />
                    <div
                      style={{
                        width: "100%",
                        background: isActiveTable("/data")
                          ? "#F36F41"
                          : "#141317",
                        height: "1vh",
                        marginTop: "1.5vh",
                        borderRadius: "4px",
                      }}
                    ></div>
                  </a>
                </Link>
              </li>
            </Tooltip>
            <Tooltip title="About" placement="bottom">
              <li className={styles.selectli}>
                <Link legacyBehavior href="/about">
                  <a className={styles.link}>
                    <LuDroplets
                      style={{
                        fontSize: "24",
                        marginTop: "3vh",
                        color: isActiveLink("/about") ? "#FFFFFF" : "#7D7D7D",
                      }}
                    />
                    <div
                      style={{
                        width: "100%",
                        background: isActiveLink("/about")
                          ? "#F36F41"
                          : "#141317",
                        height: "1vh",
                        marginTop: "1.5vh",
                        borderRadius: "4px",
                      }}
                    ></div>
                  </a>
                </Link>
              </li>
            </Tooltip>
            <Tooltip title="Camera" placement="bottom">
              <li className={styles.selectli}>
                <Link legacyBehavior href="/stream">
                  <a className={styles.link}>
                    <MdOutlinePhotoCamera
                      style={{
                        fontSize: "24",
                        marginTop: "3vh",
                        color: isActiveLink("/stream") ? "#FFFFFF" : "#7D7D7D",
                      }}
                    />
                    <div
                      style={{
                        width: "100%",
                        background: isActiveLink("/stream")
                          ? "#F36F41"
                          : "#141317",
                        height: "1vh",
                        marginTop: "1.5vh",
                        borderRadius: "4px",
                      }}
                    ></div>
                  </a>
                </Link>
              </li>
            </Tooltip>

            <Tooltip title="Sensor" placement="bottom">
              <li className={styles.selectli}>
                <Link legacyBehavior href="/sensor">
                  <a className={styles.link}>
                    <MdOutlineSensors
                      style={{
                        fontSize: "24",
                        marginTop: "3vh",
                        color: isActiveLink("/sensor") ? "#FFFFFF" : "#7D7D7D",
                      }}
                    />
                    <div
                      style={{
                        width: "100%",
                        background: isActiveLink("/sensor")
                          ? "#F36F41"
                          : "#141317",
                        height: "1vh",
                        marginTop: "1.5vh",
                        borderRadius: "4px",
                      }}
                    ></div>
                  </a>
                </Link>
              </li>
            </Tooltip>

            <div
              className={`${styles.hamburger} ${
                isMenuOpen ? styles.cross : ""
              }`}
              onClick={toggleMenu}
            >
              <div className={styles.hamburgerIcon}></div>
              <div className={styles.hamburgerIcon}></div>
              <div className={styles.hamburgerIcon}></div>
            </div>
          </ul>
        </div>

        {isMenuOpen && (
          <div
            className={`${styles.overlay} ${
              isMenuOpen ? styles.showOverlay : ""
            }`}
            onClick={closeMenu}
          ></div>
        )}

        {/* Mobile settings dropdown, visible when hamburger is clicked */}
        {isMenuOpen && (
          <div
            className={`${styles.mobileMenu} ${
              isMenuOpen ? styles.showMenu : ""
            }`}
          >
            <Tooltip title="LoRa" placement="bottom">
              <div className={styles.lora} onClick={handleLora}>
                <BsFillDeviceSsdFill
                  style={{
                    fontSize: "23",
                    color: isLora ? "#F36F41" : "#D6F8FF",
                  }}
                />
              </div>
            </Tooltip>
            <Tooltip title="Hotspot" placement="bottom">
              <div
                className={styles.hotspot}
                onClick={toggleHotspot}
                disable="false"
              >
                <RiSignalTowerFill
                  style={{
                    fontSize: "23",
                    color: isHotspotOn ? "#F36F41" : "#D6F8FF",
                  }}
                />
              </div>
            </Tooltip>
            <Tooltip title="Setting" placement="bottom">
              <div className={styles.setting2} onClick={openModal}>
                <MdOutlineSettings style={{ fontSize: "24" }} />
              </div>
            </Tooltip>
          </div>
        )}

        {/* Settings section for desktop view */}
        <div className={styles.setting}>
          <Tooltip title="LoRa" placement="bottom">
            <div
              className={styles.lora}
              onClick={handleLora}
              style={{ backgroundColor: isLora ? "#F36F41" : "#141317" }}
            >
              <BsFillDeviceSsdFill
                style={{
                  fontSize: "23",
                  color: isLora ? "#FFFFFF" : "#7D7D7D",
                }}
              />
            </div>
          </Tooltip>
          <Tooltip title="Hotspot" placement="bottom">
            <div
              className={styles.hotspot}
              onClick={toggleHotspot}
              disable="false"
              style={{ backgroundColor: isHotspotOn ? "#F36F41" : "#141317" }}
            >
              <RiSignalTowerFill
                style={{
                  fontSize: "23",
                  color: isHotspotOn ? "#FFFFFF" : "#7D7D7D",
                }}
              />
            </div>
          </Tooltip>
          <Tooltip title="Setting" placement="bottom">
            <div className={styles.setting2} onClick={openModal}>
              <MdOutlineSettings style={{ fontSize: "24" }} />
            </div>
          </Tooltip>
        </div>
      </nav>

      {/* Secondary Navbar for Table Selection */}
      {isActiveTable("/data") && (
        <>
          <nav className={styles.secondaryNavbar}>
            {/* <ul className={styles.secondaryMenu}>
              <Link legacyBehavior href="/data/AgricultureData">
                <li
                  className={
                    selectedTable === "table1" ? styles.activeTable : ""
                  }
                  onClick={() => setSelectedTable("table1")}
                >
                  Agriculture
                </li>
              </Link>
              <Link legacyBehavior href="/data/HealthData">
                <li
                  className={
                    selectedTable === "table2" ? styles.activeTable : ""
                  }
                  onClick={() => setSelectedTable("table2")}
                >
                  Health
                </li>
              </Link>
              <Link legacyBehavior href="/data/RoomData">
                <li
                  className={
                    selectedTable === "table3" ? styles.activeTable : ""
                  }
                  onClick={() => setSelectedTable("table3")}
                >
                  Room
                </li>
              </Link>
            </ul> */}
            <div className={styles.configContainer}>
              {configureInput ? (
                <div
                  className={styles.configureContainer}
                  style={{ border: "1px solid #707070" }}
                >
                  <input
                    className={styles.configureInput}
                    autoComplete="off"
                    placeholder="Enter Database URL"
                    onChange={handleConfigureInput}
                  />
                  <div
                    className={styles.configureButton}
                    onClick={handleConfigureButton}
                  >
                    <Image
                      className={styles.configureIcon}
                      src="/.DashImage/settings.png"
                      alt=""
                      width="25"
                      height="25"
                    />
                    Cloud
                  </div>
                </div>
              ) : (
                <div className={styles.configureContainer2}>
                  <div
                    className={styles.configureButton}
                    onClick={handleConfigureButton}
                  >
                    <Image
                      className={styles.configureIcon}
                      src="/.DashImage/settings.png"
                      alt=""
                      width="25"
                      height="25"
                    />
                    Cloud
                  </div>
                </div>
              )}
            </div>
            <Tooltip title="Select Sensor" placement="bottom">
                <span className={styles.span} key="navbar" >
                  <DeviceSelect
                    selectedDevice={selectedDevice}
                    setSelectedDevice={setSelectedDevice}
                  />
                </span>
            </Tooltip>
            <div className={styles.functionalIcon}>
              
              <Tooltip title="Export to Excel" placement="bottom">
                <div className={styles.exportIcon} onClick={exportToExcel}>
                  <FiDownload className={styles.downloadIcon} />
                </div>
              </Tooltip>
              <Tooltip title="Check The Graph" placement="bottom">
                <div className={styles.exportIcon}>
                  <Link legacyBehavior href="/graph">
                    <FiMonitor className={styles.downloadIcon} />
                  </Link>
                </div>
              </Tooltip>
              <Tooltip title="Upload Data to Cloud" placement="bottom">
                <div
                  className={styles.exportIcon}
                  onClick={uploadToCloud}
                  style={{ backgroundColor: upload ? "#F36F41" : "#0D0C0E" }}
                >
                  <FiUploadCloud
                    className={styles.downloadIcon}
                    style={{
                      color: upload ? "#FFFFFF" : "#D5D5D5",
                      backgroundColor: upload ? "#F36F41" : "#0D0C0E",
                    }}
                  />
                </div>
              </Tooltip>
            </div>
          </nav>
        </>
      )}

      {isModalOpen && (
        <Credential
          closeModal={closeModal}
          handleSubmit={handleFormSubmit}
          isLoading={isLoading}
        />
      )}
    </>
  );
};

export default Navbar;
