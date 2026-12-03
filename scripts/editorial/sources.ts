// Official, deliberately narrow registry: selected release metadata, never upstream photographs or release prose.
export const sources=[
 ["jupyter","jupyter/notebook","Jupyter Notebook","עבודה עם מחברות חישוב","פתחו מחברת ריקה עם תא טקסט שמתאר שאלה ותא חישוב שעונה עליה. הריצו מההתחלה ובדקו שהתוצאה חוזרת."],
 ["jupyterlab","jupyterlab/jupyterlab","JupyterLab","סביבת עבודה לניתוח נתונים","פתחו קובץ טבלה לצד מחברת. שנו ערך בעותק ובדקו אם התרשים נוצר מחדש אחרי הרצה מלאה."],
 ["numpy","numpy/numpy","NumPy","מערכים מספריים","בנו מערך של חמש מדידות ובדקו כיצד משתנה הממוצע כאשר מכפילים כל ערך בשתיים. השוו לחישוב ידני."],
 ["matplotlib","matplotlib/matplotlib","Matplotlib","שרטוט נתונים בפייתון","שרטטו אותן תצפיות פעם כנקודות ופעם כקו. דונו בשאלה איזה ייצוג מרמז על רציפות בין המדידות."],
 ["sympy","sympy/sympy","SymPy","אלגברה סימבולית","פתחו את המכפלה של שני ביטויים לינאריים ובדקו ידנית את המקדמים. הציבו ערך בשני הייצוגים כדי להשוות."],
 ["scipy","scipy/scipy","SciPy","חישוב מדעי","השוו פתרון מקורב למשוואה עם פתרון שקל לבדוק ידנית. הציבו את התוצאה במשוואה המקורית ותעדו את השארית."],
 ["pandas","pandas-dev/pandas","pandas","עבודה בטבלאות","הכינו טבלת מדידות בדויה עם תאים חסרים. השוו ספירת שורות לספירת הערכים הקיימים וכתבו מה כל מספר מייצג."],
 ["thonny","thonny/thonny","Thonny","צעדים ראשונים בתכנות","הריצו לולאה קצרה צעד אחרי צעד והכינו טבלת מעקב. לפני כל צעד נבאו איך ישתנה המשתנה."],
 ["geogebra-tools","manimCommunity/manim","Manim","הנפשה מתמטית","שרטטו מראש שלוש תמונות מפתח להנפשה של הזזת משולש. בחרו תכונה שצריכה להישאר קבועה בכל תמונה."],
 ["microbit","microbit-foundation/python-editor-v3","micro:bit Python Editor","תכנות בקר זעיר","תכננו סמל לרשת של חמש שורות וחמש עמודות. הריצו בסימולטור ובדקו שהכיוון תואם לשרטוט."]
].map(([key,repo,name,topic,lesson])=>({key,repo,name,topic,lesson,url:"https://api.github.com/repos/"+repo+"/releases/latest",home:"https://github.com/"+repo}));
export type Source=typeof sources[number];
