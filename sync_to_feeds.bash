#!/bin/bash
#
# sync_to_feeds.bash copies the legacy scripts from this repository into the
# feeds_v1.6 repository so they can be published on feeds.library.caltech.edu.
#
# usage: ./sync_to_feeds.bash [-n] [FEEDS_REPO]
#
#   -n          dry run, only show what would change
#   FEEDS_REPO  path to the feeds_v1.6 checkout (default ../feeds_v1.6)
#
# CL.js and CL-config.js are NOT copied. feeds_v1.6 builds them itself:
# make_site.bash concatenates CL-config.js (generated from
# CL-config.js.tmpl), CL-core.js, CL-ui.js, CL-feeds.js, CL-feeds-ui.js
# and CL-doi-media.js into CL.js.
#
DRY_RUN=false
if [ "$1" = "-n" ]; then
	DRY_RUN=true
	shift
fi
FEEDS_REPO="${1:-../feeds_v1.6}"
DEST="${FEEDS_REPO}/static/scripts"
FILES="CL-core.js CL-ui.js CL-feeds.js CL-feeds-ui.js CL-doi-media.js
CL-BuilderWidget.js CL-SearchWidget.js CL-feeds-lunr.js CL-doi-media-test.md"

if [ ! -d "$DEST" ]; then
	echo "ERROR: ${DEST} not found, pass the path to the feeds_v1.6 repository" 1>&2
	exit 1
fi
if [ -n "$(git status --short scripts)" ]; then
	echo "WARNING: uncommitted changes in scripts/, you may be publishing unreleased work"
fi
for NAME in $FILES; do
	if [ ! -f "scripts/${NAME}" ]; then
		echo "ERROR: scripts/${NAME} is missing" 1>&2
		exit 1
	fi
	if cmp -s "scripts/${NAME}" "${DEST}/${NAME}"; then
		echo "same       ${NAME}"
	elif [ "$DRY_RUN" = true ]; then
		echo "WOULD COPY ${NAME}"
	else
		cp -p "scripts/${NAME}" "${DEST}/${NAME}" && echo "copied     ${NAME}"
	fi
done
echo
git -C "$FEEDS_REPO" status --short static/scripts
echo "Next, in ${FEEDS_REPO}: review with git diff, then rebuild with make_site.bash."
