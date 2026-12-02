export default {
  index: {
    title: 'Introduction',
    theme: { breadcrumb: false },
  },
  quickstart: 'Quickstart',
  'how-it-works': 'How it works',
  'trust-model': 'Trust model and status',
  reference: 'Reference',
  '-- links': {
    type: 'separator',
    title: 'Links',
  },
  demo_link: {
    title: 'Live demo ↗',
    type: 'page',
    href: process.env.NEXT_PUBLIC_DEMO_URL ?? 'https://sodalabs.org/alpenglow',
    newWindow: true,
  },
  site_link: {
    title: 'sodalabs.org ↗',
    type: 'page',
    href: 'https://sodalabs.org',
    newWindow: true,
  },
  github_link: {
    title: 'GitHub ↗',
    type: 'page',
    href: 'https://github.com/sodabuild',
    newWindow: true,
  },
}
