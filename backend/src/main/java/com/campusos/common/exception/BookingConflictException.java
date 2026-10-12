package com.campusos.common.exception;

import org.springframework.http.HttpStatus;

public class BookingConflictException extends BaseAppException {
    public BookingConflictException(String message) {
        super(message, HttpStatus.CONFLICT, "BOOKING_CONFLICT");
    }
}
