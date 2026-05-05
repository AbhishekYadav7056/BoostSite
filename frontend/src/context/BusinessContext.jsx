import React, { createContext, useState, useContext } from 'react';

// Context Create kiya
const BusinessContext = createContext();

// Provider Component
export const BusinessProvider = ({ children }) => {
  const [businessData, setBusinessData] = useState({
    name: "",
    category: null
  });

  return (
    <BusinessContext.Provider value={{ businessData, setBusinessData }}>
      {children}
    </BusinessContext.Provider>
  );
};

// Custom Hook banaya taki easily kisi bhi component me use kar sakein
export const useBusiness = () => useContext(BusinessContext);
