import dossier400 from './dossier-400.webp'
import dossier800 from './dossier-800.webp'
import dossierFull from './dossier.webp'
import notebook400 from './notebook-400.webp'
import notebook800 from './notebook-800.webp'
import notebookFull from './notebook.webp'
import envelope400 from './envelope-400.webp'
import envelope800 from './envelope-800.webp'
import envelopeFull from './envelope.webp'
import hellebore400 from './hellebore-400.webp'
import helleboreFull from './hellebore.webp'

export type ResponsiveImage = {
  src: string
  srcSet: string
  width: number
  height: number
}

/**
 * Every art asset is imported instead of referenced by a root-absolute path, so
 * the build rewrites the URL with the configured base and the site keeps working
 * from a sub-path deployment. Widths come from scripts/make-responsive-images.py.
 */
export const dossier: ResponsiveImage = {
  src: dossier800,
  srcSet: `${dossier400} 400w, ${dossier800} 800w, ${dossierFull} 1219w`,
  width: 1219,
  height: 1290,
}

export const notebook: ResponsiveImage = {
  src: notebook800,
  srcSet: `${notebook400} 400w, ${notebook800} 800w, ${notebookFull} 1230w`,
  width: 1230,
  height: 1278,
}

export const envelope: ResponsiveImage = {
  src: envelope800,
  srcSet: `${envelope400} 400w, ${envelope800} 800w, ${envelopeFull} 1536w`,
  width: 1536,
  height: 1024,
}

export const hellebore: ResponsiveImage = {
  src: hellebore400,
  srcSet: `${hellebore400} 400w, ${helleboreFull} 1024w`,
  width: 1024,
  height: 1536,
}
