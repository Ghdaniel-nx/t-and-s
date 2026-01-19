import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { storage } from "@/lib/storage";
import Landing from "./Landing";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // If user is already authenticated, redirect to dashboard
    if (storage.isAuthenticated()) {
      navigate("/dashboard");
    }
  }, [navigate]);

  return <Landing />;
};

export default Index;
