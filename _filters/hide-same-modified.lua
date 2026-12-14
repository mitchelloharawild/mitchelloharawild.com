-- Hide the "Modified" date when it falls on the same day as the published date.
function Meta(meta)
  if meta.date and meta["date-modified"] then
    if pandoc.utils.stringify(meta.date) == pandoc.utils.stringify(meta["date-modified"]) then
      meta["date-modified"] = nil
    end
  end
  return meta
end
