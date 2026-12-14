/*\
title: $:/plugins/uzvg/TiddlyFlashcards/startup/delete-orphan
type: application/javascript
module-type: startup

Delete the flashcard data tiddler when its source tiddler is deleted.

\*/

/*jslint node: true, browser: true */
/*global $tw: false */
"use strict";

var DATA_PREFIX_CONFIG = "$:/config/TiddlyFlashcards/DataPrefix",
	DELETE_CONFIG = "$:/config/TiddlyFlashcards/DeleteOrphanData";

exports.name = "tiddlyflashcards-delete-orphan";
exports.platforms = ["browser"];
exports.after = ["startup"];
exports.synchronous = true;

exports.startup = function() {
	$tw.hooks.addHook("th-deleting-tiddler", function(tiddler) {
		if(!tiddler || tiddler.fields["draft.of"]) {
			return tiddler;
		}
		if($tw.wiki.getTiddlerText(DELETE_CONFIG) === "no") {
			return tiddler;
		}
		var created = tiddler.getFieldString("created"),
			prefix = ($tw.wiki.getTiddlerText(DATA_PREFIX_CONFIG) || "").trim();
		if(!created || !prefix) {
			return tiddler;
		}
		var dataTitle = prefix + created,
			data = $tw.wiki.getTiddler(dataTitle);
		if(!data) {
			return tiddler;
		}
		// Do not steal a data tiddler that belongs to another live source.
		var source = data.fields.source;
		if(source && source !== tiddler.fields.title && $tw.wiki.tiddlerExists(source)) {
			return tiddler;
		}
		$tw.wiki.deleteTiddler(dataTitle);
		return tiddler;
	});
};
