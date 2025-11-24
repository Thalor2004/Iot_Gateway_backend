import React from "react";
import styles from "./About.module.css";
import "@fontsource/inter";

const About = () => {
  return (
    <div className={styles.about}>
      <div className={styles.manual}>
        <div class={styles.text}>
          <h1 className={styles.h4}>Mantiswave IIoT Gateway</h1>

          <p>
            The <strong>Mantiswave IIoT Gateway</strong> is a high-performance
            industrial IoT (IIoT) solution designed to seamlessly connect and
            manage sensors, industrial equipment, and edge AI applications. It
            integrates <strong>5G, LoRa, and Wi-Fi</strong> connectivity to
            enable real-time data acquisition, remote monitoring, and control in
            Industry 4.0 environments.
          </p>

          <h2 style={{ color: "#F36F41" }}>Key Features:</h2>
          <ul>
            <li>
              <strong>Multi-Network Connectivity:</strong> Supports{" "}
              <strong>5G, LoRa, and Wi-Fi</strong>, ensuring seamless and
              scalable communication across industrial setups.
            </li>
            <li>
              <strong>Edge AI Processing:</strong> Runs AI models directly on
              the gateway for real-time analytics, reducing cloud dependency.
            </li>
            <li>
              <strong>Sensor Management:</strong> Efficiently collects and
              processes data from{" "}
              <strong>agriculture, health, and industrial sensors</strong>.
            </li>
            <li>
              <strong>Private 5G Support:</strong> Facilitates secure,
              low-latency communication for critical applications.
            </li>
            <li>
              <strong>Remote Monitoring & Control:</strong> Provides a web-based
              dashboard for real-time data visualization and device management.
            </li>
            <li>
              <strong>Secure & Scalable:</strong> Built-in security features
              ensure{" "}
              <strong>
                data encryption, user authentication, and access control
              </strong>
              .
            </li>
          </ul>

          <h2 style={{ color: "#F36F41" }}>Applications:</h2>
          <ul>
            <li>
              <strong>Smart Manufacturing</strong> – Monitor machine health,
              predict failures, and optimize production.
            </li>
            <li>
              <strong>Agriculture IoT</strong> – Track soil conditions, weather
              parameters, and irrigation automation.
            </li>
            <li>
              <strong>Healthcare</strong> – Connect and manage{" "}
              <strong>wearable</strong> and <strong>medical</strong> sensors for
              patient monitoring.
            </li>
            <li>
              <strong>Smart Cities</strong> – Enable intelligent infrastructure,
              energy optimization, and environmental monitoring.
            </li>
          </ul>

          <p>
            {" "}
            Mantiswave is at the forefront of{" "}
            <strong>next-gen IIoT solutions</strong>, empowering industries with{" "}
            <strong>intelligent connectivity and automation</strong>.
          </p>

          <div class="contact">
            <p>
              <strong>
                🌐 For more about us you can visit our official website:
              </strong>{" "}
              <a
                href="https://www.mantiswave.in"
                target="_blank"
                style={{ color: "#F36F41" }}
              >
                www.mantiswave.in
              </a>
            </p>
            <p>
              <strong>📧 Support Email:</strong>{" "}
              <a
                href="mailto:support@mantiswave.in"
                style={{ color: "#F36F41" }}
              >
                support@mantiswave.in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
