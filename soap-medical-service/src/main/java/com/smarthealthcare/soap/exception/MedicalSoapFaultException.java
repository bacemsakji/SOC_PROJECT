package com.smarthealthcare.soap.exception;

import org.springframework.ws.soap.server.endpoint.annotation.FaultCode;
import org.springframework.ws.soap.server.endpoint.annotation.SoapFault;

@SoapFault(faultCode = FaultCode.CLIENT)
public class MedicalSoapFaultException extends RuntimeException {
    public MedicalSoapFaultException(String message) {
        super(message);
    }
}
