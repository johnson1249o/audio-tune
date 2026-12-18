const themes = {
    base:{
        primary_color: "#EEDFD5",
        darker_primary_color: "#e62f29",
        secondary_color: "#ffffff",
        text_color: "#292B27",
        light_text_color: "#9c7d7d",
        grey_equivalent: "#ddd8d8"
    },
    nostalgic: {
        primary_color: "#004643",
        darker_primary_color: "#D1AC00",
        secondary_color: "#0C1618",
        text_color: "#D1AC00",
        light_text_color: "#FAF4D3",
        grey_equivalent: "#fad6bf"
    },
    upbeat: {
        primary_color: "#131200",
        darker_primary_color: "#f34317",
        secondary_color: "#811962",
        text_color: "#e5e9c1",
        light_text_color: "#ffdeb9",
        grey_equivalent: "#747471"
    },
    groovy: {
        primary_color: "#dee651",
        darker_primary_color: "#9D9C62",
        secondary_color: "#F0F8EA",
        text_color: "#1b2411",
        light_text_color: "#E4572E",
        grey_equivalent: "#b4aaa6"
    },
    euphoria: {
        primary_color: "#755c6b",
        darker_primary_color: "#C4D7F2",
        secondary_color: "#89c9c6",
        text_color: "#F0F7EE",
        light_text_color: "#f3f6fa",
        grey_equivalent: "#F0F7EE"
    },
    explosive: {
        primary_color: "#C42348",
        darker_primary_color: "#440c14",
        secondary_color: "#e5e9c1",
        text_color: "#3d070f",
        light_text_color: "#cf9b5f",
        grey_equivalent: "#C8C8BE"
    }
}

export function switch_theme(theme_string){
    let theme = themes[theme_string]
    try{
        transition(()=>{
            document.documentElement.style.setProperty('--primary-color', theme.primary_color);
            document.documentElement.style.setProperty('--darker-primary-color', theme.darker_primary_color);
            document.documentElement.style.setProperty('--secondary-color', theme.secondary_color);
            document.documentElement.style.setProperty('--text-color', theme.text_color);
            document.documentElement.style.setProperty('--light-text-color', theme.light_text_color);
            document.documentElement.style.setProperty('--grey-equivalent', theme.grey_equivalent);
        })
    }catch(error){
        console.log("Theme doesn't exist.")
    }
}

export function transition(callback) {
  if (!document.startViewTransition) {
    callback();
    return;
  }

  return document.startViewTransition(() => {
    callback();
  });
}