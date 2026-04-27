package com.customer.exception;

public class DuplicateNicException extends RuntimeException {
    public DuplicateNicException(String message) {
        super(message);
    }
}
