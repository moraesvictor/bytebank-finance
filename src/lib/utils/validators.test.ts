import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useFormValidation, validators } from "./validators";

describe("validators", () => {
  it("required rejects empty and blank values", () => {
    expect(validators.required("")).toBe("Este campo é obrigatório");
    expect(validators.required("   ")).toBe("Este campo é obrigatório");
    expect(validators.required("a")).toBeNull();
  });

  it.each(["ana", "ana@", "ana@example", "@example.com", "ana maria@example.com"])(
    "email rejects %s",
    (value) => {
      expect(validators.email(value)).toBe("Email inválido");
    }
  );

  it("email accepts a valid address", () => {
    expect(validators.email("ana@example.com")).toBeNull();
  });

  it("minLength accepts the exact limit", () => {
    expect(validators.minLength(3)("ab")).toBe("Mínimo de 3 caracteres");
    expect(validators.minLength(3)("abc")).toBeNull();
  });

  it("maxLength accepts the exact limit", () => {
    expect(validators.maxLength(3)("abcd")).toBe("Máximo de 3 caracteres");
    expect(validators.maxLength(3)("abc")).toBeNull();
  });

  it("currency requires more than zero", () => {
    expect(validators.currency("R$ 0,00")).toBe("Valor deve ser maior que zero");
    expect(validators.currency("R$ 0,01")).toBeNull();
  });
});

describe("useFormValidation", () => {
  it("keeps the first error of each field and clears it when fixed", () => {
    const { result } = renderHook(() =>
      useFormValidation<{ email: string; name: string }>({
        email: [validators.required, validators.email],
        name: [validators.required],
      })
    );

    let isValid = true;
    act(() => {
      isValid = result.current.validate({ email: "", name: "Ana" });
    });
    expect(isValid).toBe(false);
    expect(result.current.errors).toEqual({ email: "Este campo é obrigatório" });

    act(() => {
      isValid = result.current.validate({ email: "ana@example.com", name: "Ana" });
    });
    expect(isValid).toBe(true);
    expect(result.current.errors).toEqual({});
  });
});
