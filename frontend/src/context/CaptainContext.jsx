
import React, {
    createContext,
    useContext,
    useState,
    useCallback
} from 'react';

export const CaptainDataContext = createContext(null);

// Custom hook
export const useCaptain = () => {
    const context = useContext(CaptainDataContext);

    if (!context) {
        throw new Error(
            'useCaptain must be used within CaptainContext'
        );
    }

    return context;
};

// Initial captain data
const initialCaptain = {
    email: '',
    fullName: {
        firstName: '',
        lastName: ''
    },
    vehicle: {
        color: '',
        plate: '',
        capacity: 0,
        model: '',
        vehicleType: ''
    }
};

// Captain context provider
const CaptainContext = ({ children }) => {
    const [captain, setCaptain] = useState(initialCaptain);

    const [isLoading, setIsLoading] = useState(false);

    const [error, setError] = useState(null);

    // Stable reset function
    const resetCaptain = useCallback(() => {
        setCaptain(initialCaptain);
        setIsLoading(false);
        setError(null);
    }, []);

    return (
        <CaptainDataContext.Provider
            value={{
                captain,
                setCaptain,
                resetCaptain,
                isLoading,
                setIsLoading,
                error,
                setError
            }}
        >
            {children}
        </CaptainDataContext.Provider>
    );
};

export default CaptainContext;
