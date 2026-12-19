import React, { useContext, useEffect } from "react";
import "./Verify.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import { StoreContext } from "../../../Context/StoreContext";
import axios from "axios";

const Verify = () => {
  const [searchParams] = useSearchParams();
  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");
  const { url, token } = useContext(StoreContext);

  const navigate = useNavigate();

  useEffect(() => {
    const verifyPayment = async () => {
      const authToken = token || localStorage.getItem("token");
      if (!authToken || !orderId) {
        navigate("/");
        return;
      }

      try {
        const response = await axios.post(
          url + "/api/order/verify",
          { success, orderId },
          { headers: { token: authToken } }
        );
        if (response.data.success) {
          navigate("/myorders");
        } else {
          navigate("/");
        }
      } catch {
        navigate("/");
      }
    };

    verifyPayment();
  }, [navigate, orderId, success, token, url]);

  return (
    <div className="verify">
      <div className="spinner"></div>
    </div>
  );
};

export default Verify;
