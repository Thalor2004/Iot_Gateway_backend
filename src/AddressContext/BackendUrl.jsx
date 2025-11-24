import React, { createContext, useEffect, useState } from 'react';

export const BackendUrlContext = createContext();

export const BackendUrl = ({children})=>{

    const [baseUrl, setBaseUrl] = useState('');

    useEffect(()=>{
        if(window !== 'undefined'){
            const storedUrl = sessionStorage.getItem('backendUrl');
            setBaseUrl("127.0.0.1");
            // console.log(storedUrl);
        }
    }, []);

    return(
        <BackendUrlContext.Provider value={{setBaseUrl, baseUrl}} >
            {children}
        </BackendUrlContext.Provider>
    )
}