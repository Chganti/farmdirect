package com.farmdirect.exception;

/**
 * Business-logic exception that maps to HTTP 400 Bad Request.
 */
public class FarmDirectException extends RuntimeException {
    public FarmDirectException(String message) {
        super(message);
    }
    public FarmDirectException(String message, Throwable cause) {
        super(message, cause);
    }
}
