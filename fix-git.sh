#!/bin/bash
git filter-branch -f --env-filter '
CORRECT_NAME="prajwal-manjunath20"
CORRECT_EMAIL="prajwalmanjunath95@gmail.com"
if [ "$GIT_COMMITTER_EMAIL" = "prajwal@gmail.com" ]
then
    export GIT_COMMITTER_NAME="$CORRECT_NAME"
    export GIT_COMMITTER_EMAIL="$CORRECT_EMAIL"
fi
if [ "$GIT_AUTHOR_EMAIL" = "prajwal@gmail.com" ]
then
    export GIT_AUTHOR_NAME="$CORRECT_NAME"
    export GIT_AUTHOR_EMAIL="$CORRECT_EMAIL"
fi
' --tag-name-filter cat -- --branches --tags
