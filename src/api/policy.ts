// No production adapter is provided. A mode flag cannot authorize live data.
export function simulationAllowed(env: NodeJS.ProcessEnv, remote: string | undefined) {
  return (
    remote === '127.0.0.1' &&
    ['development', 'test'].includes(env.NODE_ENV ?? 'development') &&
    (env.CONSULTATION_MODE ?? 'simulation') === 'simulation' &&
    env.CONSULTATION_ENDPOINT === undefined
  )
}
