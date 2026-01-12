import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export interface ConsistencyCheckParams {
  novel: File;
  backstory: File;
}

export function useCheckConsistency() {
  return useMutation({
    mutationFn: async ({ novel, backstory }: ConsistencyCheckParams) => {
      const formData = new FormData();
      formData.append("novel", novel);
      formData.append("backstory", backstory);

      const res = await fetch(api.consistency.check.path, {
        method: api.consistency.check.method,
        body: formData, // Let browser set Content-Type for multipart
      });

      if (!res.ok) {
        // Attempt to parse error message if available
        try {
          const errorData = await res.json();
          throw new Error(errorData.message || "Failed to check consistency");
        } catch (e) {
          throw new Error("Failed to check consistency");
        }
      }

      // Parse with shared schema
      const data = await res.json();
      return api.consistency.check.responses[200].parse(data);
    },
  });
}
