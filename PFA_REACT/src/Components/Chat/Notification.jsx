// Notification.jsx
import React from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Notification = ({ message }) => {
  const notify = () => {
    toast(message);
  };

  React.useEffect(() => {
    if (message) {
      notify();
    }
  }, [message]);

  return <ToastContainer />;
};

export default Notification;
