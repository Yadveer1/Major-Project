package com.campusos.common.exception;

import org.springframework.http.HttpStatus;

public class InvalidTokenException extends BaseAppException {
    public InvalidTokenException(String message) {
        super(message, HttpStatus.UNAUTHORIZED, "INVALID_TOKEN");
    }
}
