import "@testing-library/jest-dom";
import { afterEach, beforeEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { reiniciarServidor } from "./apiFalsa";
import { configurarPerdidaDeSesion } from "../api/client";
import { guardarToken } from "../auth/auth";

beforeEach(() => {
    reiniciarServidor();
    guardarToken(null);
    configurarPerdidaDeSesion(() => {});
});

afterEach(() => {
    cleanup();
    localStorage.clear();
});
