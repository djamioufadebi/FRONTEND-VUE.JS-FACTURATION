import jQuery from 'jquery'

declare global {
  interface Window {
	$: typeof jQuery;
	jQuery: typeof jQuery;
  }
}

window.$ = window.jQuery = jQuery