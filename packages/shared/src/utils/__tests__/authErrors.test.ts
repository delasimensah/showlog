import { handleAuthError } from "../authErrors";

describe("handleAuthError", () => {
  it("should return a user-friendly message for known errors", () => {
    const result = handleAuthError({ message: "Invalid login credentials" });

    expect(result.message).toBe("Email or password is wrong.");
  });

  it("should map Convex Auth invalid credentials", () => {
    const result = handleAuthError(new Error("Invalid credentials"));

    expect(result.message).toBe("Email or password is wrong.");
  });

  it("should keep the one-account refusal when Convex wraps the error", () => {
    const result = handleAuthError(
      new Error(
        "Uncaught Error: This app already has an account.\n    at handler"
      )
    );

    expect(result.message).toBe("This app already has an account.");
  });

  it("should show the server's own message from a ConvexError", () => {
    const result = handleAuthError({
      message: '[Request ID: 1] {"code":"INVALID"}',
      data: { code: "INVALID", message: "Email or password is wrong." },
    });

    expect(result.message).toBe("Email or password is wrong.");
  });

  it("should map the sign-in limit when Convex wraps the error", () => {
    const result = handleAuthError(
      new Error("Uncaught Error: TooManyFailedAttempts\n    at handler")
    );

    expect(result.message).toBe(
      "Too many wrong tries. Wait a few minutes and try again."
    );
  });

  it("should not show the hidden production error text", () => {
    const result = handleAuthError(
      new Error("[Request ID: 38937f2507d3613c] Server Error")
    );

    expect(result.message).toBe(
      "Could not sign in. Check your connection and try again."
    );
  });

  it("should handle errors without message", () => {
    const result = handleAuthError({});

    expect(result.message).toBe(
      "Could not sign in. Check your connection and try again."
    );
  });

  it("should include error code when available", () => {
    const result = handleAuthError({
      message: "Invalid login credentials",
      code: "400",
    });

    expect(result.message).toBe("Email or password is wrong.");
    expect(result.code).toBe("400");
  });
});
