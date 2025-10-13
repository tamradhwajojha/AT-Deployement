import { useState, useEffect } from 'react';

export const useCountAnimation = (endValue, duration = 2000, startValue = 0) => {
    const [count, setCount] = useState(startValue);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (endValue === 0) return;
        
        setIsAnimating(true);
        const startTime = Date.now();
        const startCount = startValue;
        const difference = endValue - startCount;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth animation (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentCount = Math.floor(startCount + (difference * easeOut));
            
            setCount(currentCount);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setCount(endValue);
                setIsAnimating(false);
            }
        };

        // Small delay to ensure the component is mounted
        const timer = setTimeout(() => {
            requestAnimationFrame(animate);
        }, 100);

        return () => clearTimeout(timer);
    }, [endValue, duration, startValue]);

    return { count, isAnimating };
};

