"use client";

import { useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

interface SSEEvent {
  type: string;
  data?: Record<string, unknown>;
  timestamp?: string;
}

export function useRealtime() {
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (eventSourceRef.current) return;

    const es = new EventSource("/api/events");
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const parsed: SSEEvent = JSON.parse(event.data);

        switch (parsed.type) {
          case "agent_status_change":
            queryClient.invalidateQueries({ queryKey: ["agents"] });
            break;
          case "task_update":
            queryClient.invalidateQueries({ queryKey: ["tasks"] });
            break;
          case "new_message":
            queryClient.invalidateQueries({ queryKey: ["channels"] });
            break;
          case "metric_update":
            queryClient.invalidateQueries({ queryKey: ["analytics"] });
            break;
        }
      } catch {
        // Ignore parse errors
      }
    };

    es.onerror = () => {
      es.close();
      eventSourceRef.current = null;
      // Reconnect after 5 seconds
      setTimeout(connect, 5000);
    };
  }, [queryClient]);

  useEffect(() => {
    connect();
    return () => {
      eventSourceRef.current?.close();
      eventSourceRef.current = null;
    };
  }, [connect]);
}
