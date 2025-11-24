
# Acrylic Frontend - Documentation

Dark Theme Gateway Acrylic.

## Note...

While typing any command in terminal if asked Password then type your system Password which you use for system login.

## Project Structure

```plaintext
webfrontend/            # 1st Terminal opens here
└── IIoT_electron/       # 2nd Terminal opens here

```

## Setup Instructions
   
### Frontend Setup

1. **Open NIB folder:**

   - Go to Acrylic Dashboard folder and open ```webfrontend```.
   - In the same directory/folder open terminal by right-click the mouse then select ```Open in Terminal```.

2. **Install Dependencies:**
   
   *In the same terminal copy and paste below command.*

   ```bash
   npm install
   npm run build
   sudo cp -r .DashImage/ /
   sudo cp mantisIIoT.desktop /usr/share/applications/
   
   ```
   - Now close this terminal and copy the `out` folder present in the same directory by right-click on ``out`` folder and select `Copy`.
   
4. **Configure of out Folder**

   - Open ```IIoT_electron``` in same folder.
   - Now Paste `out` folder by right-click the mouse and select `Paste` or type `Ctrl + V`.
   - Open terminal in the same directory by right-click the mouse and select `Open in Terminal`.
     
   *In the same terminal copy and paste below command one by one.*
     

   ```bash
   npm install
   sudo mkdir /etc/mantisGateway
   sudo cp -rf out /etc/mantisGateway
   sudo cp -rf favicon512.png /etc/mantisGateway
   sudo cp -rf favicon.ico /etc/mantisGateway
   npm run dist
   
   ```
      
5. **Open dist Folder**

   - Now close this terminal.
   - Open ```dist``` folder present in your electron folder.
   - Open terminal by right-click the mouse and then select ```Open in Terminal```.
     
   *In this new terminal copy and paste below command.*
   
   ```bash
   sudo cp -rf MantisIIoT-2.0.0-arm64.AppImage /etc/mantisGateway/MantisIIoT
   
   ```

5. **Making App Image**

    - Now in the same terminal copy and paste below command one by one.

    ```bash
    cd /etc/mantisGateway/
    sudo chmod +x MantisIIoT
    sudo apt-get install fuse
   
    ```
    *Now we have to check whether MantisIIoT is working or not.*

    ```bash
    ./MantisIIoT
   
    ```


## Open App
   - Now you can see an App with Mantiswave logo named with ```MantisIIoT``` in Show Applications on your Ubuntu Taskbar. You can also restart system to view the App.
   - After installing delete the entire `webfrontend` file.

## Troubleshoot

   - Sometimes the app may not appear; in such case, type the following command in a terminal.

      ```bash
      sudo gedit /usr/share/applications/mantisIIoT.desktop
      
      ```

   - A file will now open; simply save it and close it.



##### All Rights Reserved © Mantiswave Networks
