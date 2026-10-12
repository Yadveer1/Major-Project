package com.campusos.common.exception;

import org.springframework.http.HttpStatus;

public class FileValidationException extends BaseAppException {
    public FileValidationException(String message) {
        super(message, HttpStatus.BAD_REQUEST, "FILE_VALIDATION_ERROR");
    }
}
