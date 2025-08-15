import { useEffect } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

const SocketTest = () => {
  useEffect(() => {
    socket.on("connect", () => {
      console.log("✅ Connected to backend");
    });

    socket.on("server_message", (data) => {
      console.log("📩 Message from server:", data.msg);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return <div className="text-white">Socket connection active. Check console.</div>;
};

export default SocketTest;