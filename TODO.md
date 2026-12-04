Action Items
============

Bugs
----

Next Steps
----------

- [ ] convert legacy JavaScript into TypeScript
    - [ ] factor the legacy code base into CL-core.ts and CL-feeds.ts
    - [ ] Migrate the UI components to CL-web-components project
- [ ] Make release of v1 to feeds.library.caltech.edu and software.library.caltech.edu.

Someday, Maybe
--------------


## GitHub

- [x] issue #3 cl.BaseURL (fixed: the widget now sets cl.FeedsBaseURL, developer mode uses the page origin)
      I was doing some testing and wanted to set the url to our S3 test bucket

      cl.BaseURL gets set by the widget here: https://github.com/caltechlibrary/cl-js/blob/9cff436c886514d9af4834cf3314b153b168d6ec/scripts/CL-BuilderWidget.js#L371

      but it doesn't do anything. I think the variable is actually cl.FeedsBaseURL (https://github.com/caltechlibrary/cl-js/blob/9cff436c886514d9af4834cf3314b153b168d6ec/scripts/CL-feeds.js#L40), but since it is hard coded in the function there doesn't seem to be a way to modify it without editing CL.js.

      It's not that bad to modify CL.js for testing, and I think we can just delete the portion of the widget code that sets cl.BaseURL.  We could also create a method to update the base url (or whatever would make sense for javascript).
- [ ] issue #5 Webcomponents for common bibliographic elements
      Moved to CL-Web-Components: https://github.com/caltechlibrary/CL-web-components/issues/60
      W3C Web components can be used for both display and form elements.   In terms of display having some web components handle common data shapes like creators (e.g. given_name, family_name, ORCID) could be highly useful for both Feeds and the Widget builder output.

          + MDN site on Web Components: https://developer.mozilla.org/en-US/docs/Web/Web_Components
          + MDN site on Web Templates: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/template
- [x] issue #6 Issue with year header wrapping (fixed: whitespace between jump list links; ul/li for accessibility deferred, it needs matching Builder Widget CSS)
      If a patron has a long publication history, the year header overflows. Example: http://www.bellanplasmagroup.caltech.edu/publications/index.html

      Tommy took a look and identified that there isn't any white space between the elements, which makes them not wrap correctly. He also mentioned that using list items instead of bare links will be better for accessibility, since screen readers allow people to navigate through lists very quickly, whereas many bare links are more difficult.
- [ ] issue #7 Fix video widget bug
      We have a email rebort that embedding videos stored in CaltechDATA via the DOI isn't working.
