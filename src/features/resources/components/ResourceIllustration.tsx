import { Box } from '@mui/material';

const layers = [
  ['ground', '86.67% 30.83% 5.56% 33.06%'],
  ['base', '72.22% 41.39% 8.89% 43.06%'],
  ['shoulder', '61.67% 45% 20.37% 45.28%', '-1.55% 0 -0.52% -1.43%'],
  ['upperarm', '37.78% 48.95% 26.15% 34.17%'],
  ['elbow', '27.78% 57.25% 52.22% 31.11%', '-1.39% 0 -1.39% -1.19%'],
  ['forearm', '14.8% 39.72% 58.33% 38.06%'],
  ['wristone', '14.44% 36.39% 68.89% 55.28%', '-1.67% 0 0 -1.67%'],
  ['wristtwo', '21.11% 30.81% 57.46% 59.17%'],
  ['toolwrist', '33.33% 27.01% 50.88% 64.44%'],
] as const;

/** Ilustrația UR5 din frame-ul Figma pentru detaliul resursei. */
export function ResourceIllustration() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'relative',
        width: (theme) => `min(63%, ${theme.spacing(65)})`,
        aspectRatio: '2 / 1',
      }}
    >
      {layers.map(([name, inset, assetOffset]) => (
        <Box key={name} sx={{ position: 'absolute', inset }}>
          <Box
            component="img"
            src={`/figma/ur5-${name}.svg`}
            alt=""
            sx={{
              position: 'absolute',
              inset: assetOffset ?? 0,
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          />
        </Box>
      ))}
    </Box>
  );
}
