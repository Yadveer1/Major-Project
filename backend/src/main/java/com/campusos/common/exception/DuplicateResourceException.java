package com.campusos.common.exception;

import org.springframework.http.HttpStatus;

public class DuplicateResourceException extends BaseAppException {
    public DuplicateResourceException(String message) {
        super(message, HttpStatus.CONFLICT, "DUPLICATE_RESOURCE");
    }
}
