## Packages
framer-motion | Smooth animations for results and interactions
clsx | Conditional class merging
tailwind-merge | Tailwind class handling

## Notes
Backend endpoint POST /api/check-consistency expects multipart/form-data
Fields: 'novel' (file), 'backstory' (file)
Response: { prediction: number, rationale: string }
