import { Request, Response } from "express";
import { Ambulance, AppState, Doctor, UpdateRequest, UpdateResponse } from "@shared/api";

// Simple in-memory state (reset on server restart)
const state: AppState = {
  ambulances: [
    { id: "amb-1", name: "PulseCare A1", lat: 18.5204, lon: 73.8567, phone: "+919876543210", available: 2, total: 3 },
    { id: "amb-2", name: "CityMed A2", lat: 18.5305, lon: 73.8476, phone: "+919911223344", available: 1, total: 2 },
    { id: "amb-3", name: "RapidAid A3", lat: 18.5010, lon: 73.8650, phone: "+919933221144", available: 0, total: 1 },
    { id: "amb-4", name: "Lifeline A4", lat: 18.5570, lon: 73.8070, phone: "+918888777666", available: 3, total: 3 },
  ],
  doctors: [
    { id: "doc-1", name: "Dr. A. Mehta", specialization: "Cardiology", hospital: "Ruby Hall Clinic", lat: 18.5315, lon: 73.8769, phone: "+919900112233", onDuty: true },
    { id: "doc-2", name: "Dr. R. Kulkarni", specialization: "Emergency Medicine", hospital: "Sassoon General Hospital", lat: 18.5286, lon: 73.8740, phone: "+919955667788", onDuty: true },
    { id: "doc-3", name: "Dr. P. Deshpande", specialization: "Orthopedics", hospital: "Deenanath Mangeshkar", lat: 18.5018, lon: 73.8278, phone: "+919922334455", onDuty: false },
    { id: "doc-4", name: "Dr. S. Shah", specialization: "Pediatrics", hospital: "Jehangir Hospital", lat: 18.5310, lon: 73.8760, phone: "+919977665544", onDuty: true },
  ],
  updatedAt: Date.now(),
};

const clients = new Set<Response>();

function broadcast() {
  const payload = `data: ${JSON.stringify(state)}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch (err) {
      // drop client on error
      clients.delete(res);
    }
  }
}

export function getState(_req: Request, res: Response) {
  res.json(state);
}

export function sse(_req: Request, res: Response) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  clients.add(res);
  // send initial
  res.write(`data: ${JSON.stringify(state)}\n\n`);

  reqOnClose(res);
}

function reqOnClose(res: Response) {
  // @ts-ignore - req is accessible via res.req in express
  const req = res.req as Request | undefined;
  req?.on("close", () => {
    clients.delete(res);
  });
}

export function updateState(req: Request, res: Response) {
  const body = req.body as UpdateRequest<Ambulance | Doctor>;
  if (!body || !body.type || !body.id || !body.changes) {
    return res.status(400).json({ error: "Invalid payload" });
  }

  if (body.type === "ambulance") {
    const idx = state.ambulances.findIndex((a) => a.id === body.id);
    if (idx === -1) return res.status(404).json({ error: "Ambulance not found" });
    state.ambulances[idx] = { ...state.ambulances[idx], ...(body.changes as Partial<Ambulance>) };
  } else if (body.type === "doctor") {
    const idx = state.doctors.findIndex((d) => d.id === body.id);
    if (idx === -1) return res.status(404).json({ error: "Doctor not found" });
    state.doctors[idx] = { ...state.doctors[idx], ...(body.changes as Partial<Doctor>) };
  }

  state.updatedAt = Date.now();
  broadcast();
  const out: UpdateResponse = { ok: true };
  res.json(out);
}
