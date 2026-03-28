// Tech Icons from https://devicon.dev/
// This utility provides Devicon classes for various technologies

export interface TechIcon {
  name: string;
  iconClass: string;
}

// Comprehensive map of technology names to their Devicon class names
// Based on https://devicon.dev/ - all icons are copyright-free
const deviconMap: Record<string, string> = {
  // Programming Languages
  javascript: 'javascript',
  js: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  python: 'python',
  java: 'java',
  cpp: 'cplusplus',
  'c++': 'cplusplus',
  c: 'c',
  csharp: 'csharp',
  'c#': 'csharp',
  go: 'go',
  golang: 'go',
  rust: 'rust',
  php: 'php',
  ruby: 'ruby',
  swift: 'swift',
  kotlin: 'kotlin',
  dart: 'dart',
  scala: 'scala',
  perl: 'perl',
  r: 'r',
  matlab: 'matlab',
  lua: 'lua',
  haskell: 'haskell',
  clojure: 'clojure',
  elixir: 'elixir',
  erlang: 'erlang',
  fsharp: 'fsharp',
  'f#': 'fsharp',
  objectivec: 'objectivec',
  'objective-c': 'objectivec',
  
  // Web Technologies
  html: 'html5',
  html5: 'html5',
  css: 'css3',
  css3: 'css3',
  sass: 'sass',
  scss: 'sass',
  less: 'less',
  stylus: 'stylus',
  
  // Frontend Frameworks
  react: 'react',
  reactjs: 'react',
  reactnative: 'react',
  'react-native': 'react',
  angular: 'angularjs',
  angularjs: 'angularjs',
  vue: 'vuejs',
  vuejs: 'vuejs',
  svelte: 'svelte',
  ember: 'ember',
  backbone: 'backbonejs',
  jquery: 'jquery',
  bootstrap: 'bootstrap',
  tailwind: 'tailwindcss',
  tailwindcss: 'tailwindcss',
  bulma: 'bulma',
  materialize: 'materialize',
  
  // Backend Frameworks
  nodejs: 'nodejs',
  node: 'nodejs',
  express: 'express',
  nestjs: 'nestjs',
  nextjs: 'nextjs',
  nuxtjs: 'nuxtjs',
  gatsby: 'gatsby',
  django: 'django',
  flask: 'flask',
  fastapi: 'fastapi',
  spring: 'spring',
  laravel: 'laravel',
  symfony: 'symfony',
  rails: 'rails',
  sinatra: 'ruby',
  
  // Databases
  mysql: 'mysql',
  postgresql: 'postgresql',
  postgres: 'postgresql',
  mongodb: 'mongodb',
  mongo: 'mongodb',
  redis: 'redis',
  sqlite: 'sqlite',
  oracle: 'oracle',
  cassandra: 'cassandra',
  couchdb: 'couchdb',
  neo4j: 'neo4j',
  influxdb: 'influxdb',
  
  // Mobile Development
  flutter: 'flutter',
  ionic: 'ionic',
  cordova: 'cordova',
  xamarin: 'xamarin',
  
  // DevOps & Cloud
  docker: 'docker',
  kubernetes: 'kubernetes',
  k8s: 'kubernetes',
  jenkins: 'jenkins',
  gitlab: 'gitlab',
  github: 'github',
  bitbucket: 'bitbucket',
  aws: 'amazonwebservices',
  amazon: 'amazonwebservices',
  azure: 'azure',
  gcp: 'googlecloud',
  google: 'googlecloud',
  digitalocean: 'digitalocean',
  heroku: 'heroku',
  netlify: 'netlify',
  vercel: 'vercel',
  terraform: 'terraform',
  ansible: 'ansible',
  vagrant: 'vagrant',
  
  // Operating Systems
  linux: 'linux',
  ubuntu: 'ubuntu',
  debian: 'debian',
  centos: 'centos',
  redhat: 'redhat',
  fedora: 'fedora',
  windows: 'windows8',
  macos: 'apple',
  apple: 'apple',
  
  // Development Tools
  git: 'git',
  vscode: 'vscode',
  vim: 'vim',
  intellij: 'intellij',
  webstorm: 'webstorm',
  pycharm: 'pycharm',
  androidstudio: 'androidstudio',
  xcode: 'xcode',
  atom: 'atom',
  sublime: 'sublimetext',
  
  // Build Tools & Package Managers
  webpack: 'webpack',
  vite: 'vitejs',
  rollup: 'rollup',
  parcel: 'parcel',
  gulp: 'gulp',
  grunt: 'grunt',
  npm: 'npm',
  yarn: 'yarn',
  pnpm: 'pnpm',
  bower: 'bower',
  composer: 'composer',
  pip: 'python',
  maven: 'maven',
  gradle: 'gradle',
  
  // Testing Frameworks
  jest: 'jest',
  mocha: 'mocha',
  jasmine: 'jasmine',
  cypress: 'cypressio',
  selenium: 'selenium',
  pytest: 'pytest',
  junit: 'junit',
  
  // Graphics & Game Development
  unity: 'unity',
  unreal: 'unrealengine',
  unrealengine: 'unrealengine',
  godot: 'godot',
  blender: 'blender',
  maya: 'maya',
  photoshop: 'photoshop',
  illustrator: 'illustrator',
  figma: 'figma',
  sketch: 'sketch',
  
  // 3D & Graphics APIs
  opengl: 'opengl',
  glsl: 'opengl',
  vulkan: 'vulkan',
  directx: 'directx',
  
  // Browsers & Web
  chrome: 'chrome',
  firefox: 'firefox',
  safari: 'safari',
  edge: 'ie10',
  devtools: 'chrome',
  
  // Monitoring & Analytics
  grafana: 'grafana',
  prometheus: 'prometheus',
  elasticsearch: 'elasticsearch',
  kibana: 'kibana',
  logstash: 'logstash',
  
  // Communication & Collaboration
  slack: 'slack',
  discord: 'discord',
  trello: 'trello',
  jira: 'jira',
  confluence: 'confluence',
  
  // Content Management
  wordpress: 'wordpress',
  drupal: 'drupal',
  magento: 'magento',
  shopify: 'shopify',
  
  // Machine Learning & AI
  tensorflow: 'tensorflow',
  pytorch: 'pytorch',
  opencv: 'opencv',
  pandas: 'pandas',
  numpy: 'numpy',
  jupyter: 'jupyter',
  
  // System Design (fallback to related icons)
  system_design: 'amazonwebservices',
  systemdesign: 'amazonwebservices',
  architecture: 'kubernetes',
  microservices: 'docker',
  
  // Fallbacks for common terms
  sql: 'mysql',
  database: 'mysql',
  api: 'fastapi',
  rest: 'postman',
  graphql: 'graphql',
  websocket: 'socketio',
  
  // Default fallback
  unknown: 'devicon'
};

/**
 * Get the Devicon class name for a technology
 * @param techName - The technology name (e.g., 'javascript', 'react')
 * @param variant - Icon variant: 'plain' | 'original' | 'line' (default: 'plain')
 * @param colored - Whether to use colored version (default: true)
 * @returns The Devicon class name
 */
export function getDeviconClass(
  techName: string, 
  variant: 'plain' | 'original' | 'line' = 'plain',
  colored: boolean = true
): string {
  const iconName = deviconMap[techName.toLowerCase()] || techName.toLowerCase();
  const colorSuffix = colored ? '-colored' : '';
  return `devicon-${iconName}-${variant}${colorSuffix}`;
}

/**
 * React component for rendering a Devicon tech icon
 */
interface TechIconProps {
  name: string;
  variant?: 'plain' | 'original' | 'line';
  colored?: boolean;
  size?: number;
  className?: string;
}

export function TechIcon({ 
  name, 
  variant = 'plain', 
  colored = true, 
  size = 24, 
  className = '' 
}: TechIconProps) {
  const iconClass = getDeviconClass(name, variant, colored);
  
  return (
    <i 
      className={`${iconClass} ${className}`}
      style={{ fontSize: `${size}px` }}
      title={name}
    />
  );
}
