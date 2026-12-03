import { Box, Stack, Typography } from '@mui/material';
import { design } from '../../../theme';

const features = [
  ['Rezervări în timp real', 'Disponibilitate live pentru fiecare echipament'],
  ['Aprobări centralizate', 'Flux clar pentru coordonatorii de grant'],
  ['Rapoarte pentru granturi', 'Export pentru justificarea cheltuielilor'],
];

const rings = [
  ['ring1', 200, 440],
  ['ring2', 280, 288],
  ['ring3', 360, 208],
] as const;

const equipment = [
  ['ground', '86.67% 30.83% 5.56% 33.06%'],
  ['base', '72.22% 41.39% 8.89% 43.06%'],
  ['shoulder', '61.67% 45% 20.37% 45.28%', '-1.55% 0 -0.52% -1.43%'],
  ['upper-arm', '37.78% 48.95% 26.15% 34.17%'],
  ['elbow', '27.78% 57.25% 52.22% 31.11%', '-1.39% 0 -1.39% -1.19%'],
  ['forearm', '14.8% 39.72% 58.33% 38.06%'],
  ['wrist-one', '14.44% 36.39% 68.89% 55.28%', '-1.67% 0 0 -1.67%'],
  ['wrist-two', '21.11% 30.81% 57.46% 59.17%'],
  ['tool-wrist', '33.33% 27.01% 50.88% 64.44%'],
] as const;

/** Panoul de identitate ResLab USV din ecranul de autentificare. */
export function LoginBrandPanel() {
  return (
    <Box
      component="aside"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        bgcolor: design.navy,
        backgroundImage: design.brandGradient,
        color: 'common.white',
        px: { xs: 3, md: 5, lg: 8 },
        pt: { xs: 3, md: 7 },
        pb: { xs: 3, md: 7 },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box aria-hidden="true" sx={{ display: { xs: 'none', md: 'block' } }}>
        {rings.map(([name, left, bottom]) => (
          <Box
            key={name}
            component="img"
            src={`/figma/${name}.svg`}
            alt=""
            sx={{
              position: 'absolute',
              left,
              top: `calc(100% - ${bottom}px)`,
              pointerEvents: 'none',
            }}
          />
        ))}
        <Box
          sx={{
            position: 'absolute',
            right: 30,
            bottom: 305,
            width: 290,
            height: 145,
            opacity: 0.75,
          }}
        >
          {equipment.map(([name, inset, assetOffset]) => (
            <Box key={name} sx={{ position: 'absolute', inset }}>
              <Box
                component="img"
                src={`/figma/${name}.svg`}
                alt=""
                sx={{ position: 'absolute', inset: assetOffset ?? 0, display: 'block' }}
              />
            </Box>
          ))}
        </Box>
      </Box>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ position: 'relative' }}>
        <Box
          component="img"
          src="/favicon.svg"
          alt=""
          sx={{ width: design.markSize, height: design.markSize, flexShrink: 0 }}
        />
        <Typography variant="h6" component="span">
          ResLab USV
        </Typography>
      </Stack>
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'relative',
          flexDirection: 'column',
          flex: 1,
          pt: 9.75,
        }}
      >
        <Typography variant="h2" component="p" sx={{ maxWidth: design.brandHeadingWidth }}>
          Toate resursele de cercetare,
          <br /> într-un singur loc.
        </Typography>
        <Typography sx={{ mt: 3, maxWidth: design.brandDescriptionWidth, color: design.brandText }}>
          Rezervă echipamente, urmărește orele pe grant și coordonează laboratoarele universității
          dintr-o singură aplicație.
        </Typography>
        <Stack spacing={2.75} sx={{ mt: 'auto', pt: 18 }}>
          {features.map(([label, description]) => (
            <Stack key={label} direction="row" spacing={2}>
              <Box
                aria-hidden="true"
                sx={{
                  width: design.markSize,
                  height: design.markSize,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 1,
                  bgcolor: design.brandOverlay,
                }}
              >
                ✓
              </Box>
              <Box>
                <Typography variant="subtitle2">{label}</Typography>
                <Typography variant="body2" sx={{ color: design.brandText }}>
                  {description}
                </Typography>
              </Box>
            </Stack>
          ))}
        </Stack>
        <Typography variant="caption" sx={{ mt: 7, color: design.brandText }}>
          Universitatea Ștefan cel Mare din Suceava
        </Typography>
      </Box>
    </Box>
  );
}
