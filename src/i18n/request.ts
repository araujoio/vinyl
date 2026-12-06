import { locale as getRootLocale } from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale: localeOverride }) => {
  const requested = localeOverride ?? (await getRootLocale());
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  const [
    Metadata,
    Header,
    Sidebar,
    Home,
    Search,
    Footer,
    WebPlayer,
    Settings,
    NotFound,
    Errors,
    Login,
    SignUp,
    Artist,
  ] = await Promise.all([
    import(`../../messages/${locale}/metadata.json`),
    import(`../../messages/${locale}/header.json`),
    import(`../../messages/${locale}/sidebar.json`),
    import(`../../messages/${locale}/home.json`),
    import(`../../messages/${locale}/search.json`),
    import(`../../messages/${locale}/footer.json`),
    import(`../../messages/${locale}/web-player.json`),
    import(`../../messages/${locale}/settings.json`),
    import(`../../messages/${locale}/not-found.json`),
    import(`../../messages/${locale}/errors.json`),
    import(`../../messages/${locale}/login.json`),
    import(`../../messages/${locale}/signup.json`),
    import(`../../messages/${locale}/artist.json`),
  ]);

  return {
    locale,
    messages: {
      Metadata: Metadata.default,
      meta: Metadata.default,
      Header: Header.default,
      Sidebar: Sidebar.default,
      Home: Home.default,
      Search: Search.default,
      Footer: Footer.default,
      WebPlayer: WebPlayer.default,
      Settings: Settings.default,
      NotFound: NotFound.default,
      errors: Errors.default,
      Login: Login.default,
      SignUp: SignUp.default,
      Artist: Artist.default,
    },
  };
});
