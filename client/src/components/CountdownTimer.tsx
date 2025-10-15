import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  endDate: string; // ISO date string
  onExpire?: () => void; // Optional callback when timer expires
  className?: string;
  showIcon?: boolean;
}

export default function CountdownTimer({ 
  endDate, 
  onExpire, 
  className = "",
  showIcon = true 
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState("");
  const [isExpired, setIsExpired] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false); // Last hour

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const distance = new Date(endDate).getTime() - now;

      if (distance < 0) {
        setTimeLeft("Expired");
        setIsExpired(true);
        if (onExpire && !isExpired) {
          onExpire();
        }
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      // Check if less than 1 hour remaining
      setIsUrgent(distance < 60 * 60 * 1000);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${minutes}m ${seconds}s`);
      }
    };

    // Calculate immediately
    calculateTimeLeft();

    // Update every second
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [endDate, onExpire, isExpired]);

  if (isExpired) {
    return (
      <div className={`flex items-center gap-1 text-sm font-semibold text-destructive ${className}`}>
        {showIcon && <Clock className="w-4 h-4" />}
        <span>Promo Ended</span>
      </div>
    );
  }

  return (
    <div 
      className={`flex items-center gap-1 text-sm font-semibold ${
        isUrgent 
          ? "text-orange-600 dark:text-orange-400 animate-pulse" 
          : "text-green-600 dark:text-green-400"
      } ${className}`}
    >
      {showIcon && <Clock className="w-4 h-4" />}
      <span>Ends in {timeLeft}</span>
    </div>
  );
}
