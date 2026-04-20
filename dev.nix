let
  # Branch: nixos-unstable
  # Date of commit: 2026-04-14
  commit_ref = "4bd9165a9165d7b5e33ae57f3eecbcb28fb231c9";
  nixpkgs = fetchTarball "https://github.com/NixOS/nixpkgs/tarball/${commit_ref}";
  pkgs = import nixpkgs {
    config = { };
    overlays = [ ];
  };
in

pkgs.mkShellNoCC {
  packages = with pkgs; [
    nodejs_24
    typescript-language-server
  ];

  TMUX_SESSION = "Build a web scraper in Typescript";

  shellHook = ''
    tmux new-session -d -s "$TMUX_SESSION"
    exec tmux attach -t "$TMUX_SESSION"
  '';
}
